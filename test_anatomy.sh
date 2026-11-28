#!/usr/bin/env bash
# test_anatomy.sh — instala e testa a skill "anatomy" do Claude Code.
#
# A skill "anatomy" faz um raio-X de um repositório: estrutura de pastas,
# linguagens, arquivos-chave e histórico Git, para o Claude explicar
# "a anatomia" de um projeto.
#
# Uso:
#   bash test_anatomy.sh            # instala no escopo global (~/.claude/skills/anatomy)
#   bash test_anatomy.sh projeto    # instala só na pasta atual (.claude/skills/anatomy)

set -euo pipefail

ESCOPO="${1:-global}"
case "$ESCOPO" in
  global)  BASE="${HOME}/.claude/skills" ;;
  projeto) BASE="$(pwd)/.claude/skills" ;;
  -h|--help) sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
  *) echo "Escopo inválido: '$ESCOPO' (use 'global' ou 'projeto')" >&2; exit 2 ;;
esac

DEST="${BASE}/anatomy"
echo "==> Instalando skill 'anatomy' em: ${DEST}"
mkdir -p "${DEST}/scripts"

# ---------------------------------------------------------------- SKILL.md
cat > "${DEST}/SKILL.md" <<'EOF'
---
name: anatomy
description: Faz um raio-X ("anatomia") de um repositório ou pasta — estrutura de diretórios, linguagens por extensão, arquivos-chave (README, manifestos, CI), tamanho e histórico Git (branches, commits recentes, autores). Use quando o usuário pedir para entender, mapear, resumir ou explicar a estrutura de um projeto, ou disser "anatomia do repo", "como esse projeto está organizado", "me dá um overview do código".
---

# Anatomia de um repositório

## Quando usar
O usuário quer entender rapidamente como um projeto está organizado antes de
mexer nele, ou pede um resumo/mapa do repositório.

## Passos
1. Rode o coletor na raiz do projeto (ou no caminho que o usuário indicar):
   ```bash
   bash "<pasta-desta-skill>/scripts/anatomy.sh" [caminho]
   ```
   `<pasta-desta-skill>` é a pasta onde este SKILL.md está
   (`~/.claude/skills/anatomy` ou `.claude/skills/anatomy`).
2. Leia a saída e, se necessário, abra os arquivos-chave listados
   (README, manifestos de dependências, pontos de entrada).
3. Responda ao usuário com:
   - **Propósito** do projeto em 1–2 frases (do README/manifestos).
   - **Mapa** das pastas principais e o papel de cada uma.
   - **Stack**: linguagens, frameworks e ferramentas de build/teste.
   - **Pontos de entrada**: onde a execução começa.
   - **Histórico**: atividade recente e branches relevantes.
   - **Próximos passos** sugeridos para quem vai começar a contribuir.

## Regras
- Não invente: baseie tudo na saída do script e nos arquivos lidos.
- Responda no idioma do usuário.
- Em repositórios grandes, resuma; não despeje a árvore inteira.
EOF

# ------------------------------------------------------- scripts/anatomy.sh
cat > "${DEST}/scripts/anatomy.sh" <<'EOF'
#!/usr/bin/env bash
# Coleta a "anatomia" de um repositório. Uso: anatomy.sh [caminho]
set -uo pipefail

ALVO="${1:-.}"
cd "$ALVO" 2>/dev/null || { echo "Caminho não encontrado: $ALVO" >&2; exit 1; }
RAIZ="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$RAIZ"

IGNORAR='(^|/)(\.git|node_modules|\.venv|venv|__pycache__|dist|build|target|\.next|vendor)(/|$)'

listar() {
  if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    { git ls-files; git ls-files --others --exclude-standard; } | sort -u
  else
    find . -type f | sed 's|^\./||' | grep -Ev "$IGNORAR"
  fi
}
ARQS="$(listar)"
TOTAL=$(printf '%s\n' "$ARQS" | grep -c . || true)

echo "# Anatomia de: $RAIZ"
echo
echo "## Visão geral"
echo "- Arquivos: $TOTAL"
echo "- Tamanho em disco (sem .git): $(du -sh --exclude=.git . 2>/dev/null | cut -f1)"
echo

echo "## Estrutura (até 2 níveis)"
printf '%s\n' "$ARQS" | awk -F/ '{ if (NF==1) print $1; else if (NF==2) print $1"/"$2; else print $1"/"$2"/…" }' \
  | sort -u | head -n 60
[ "$TOTAL" -gt 60 ] && echo "… (truncado)"
echo

echo "## Linguagens / extensões"
printf '%s\n' "$ARQS" | awk -F/ '{print $NF}' | awk -F. 'NF>1 && $1!="" {print tolower($NF); next} {print "(sem extensão)"}' \
  | sort | uniq -c | sort -rn | head -n 15
echo

echo "## Arquivos-chave"
for f in README.md README readme.md CONTRIBUTING.md LICENSE CLAUDE.md AGENTS.md \
         package.json pyproject.toml requirements.txt setup.py go.mod Cargo.toml \
         pom.xml build.gradle Gemfile composer.json Makefile Dockerfile docker-compose.yml \
         .github/workflows .gitlab-ci.yml tsconfig.json .env.example; do
  [ -e "$f" ] && echo "- $f"
done
echo

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "## Git"
  echo "- Branch atual: $(git branch --show-current 2>/dev/null)"
  echo "- Total de commits: $(git rev-list --count HEAD 2>/dev/null || echo 0)"
  echo "- Branches: $(git branch -a --format='%(refname:short)' 2>/dev/null | tr '\n' ' ')"
  echo "- Remotos: $(git remote 2>/dev/null | tr '\n' ' ')"
  echo
  echo "### Commits recentes"
  git log --oneline -n 10 2>/dev/null
  echo
  echo "### Autores (por nº de commits)"
  git shortlog -sn HEAD 2>/dev/null | head -n 10
  echo
  echo "### Arquivos mais alterados"
  git log --name-only --pretty=format: 2>/dev/null | grep . | sort | uniq -c | sort -rn | head -n 10
  echo
  echo "### Mudanças não commitadas"
  git status --short 2>/dev/null | head -n 20
else
  echo "## Git"
  echo "(não é um repositório Git)"
fi
EOF
chmod +x "${DEST}/scripts/anatomy.sh"

# ------------------------------------------------------------------ testes
echo "==> Testando a instalação"
FALHAS=0
ok()    { echo "  [ok]    $1"; }
falha() { echo "  [FALHA] $1"; FALHAS=$((FALHAS+1)); }

[ -f "${DEST}/SKILL.md" ] && ok "SKILL.md existe" || falha "SKILL.md ausente"

[ "$(head -n1 "${DEST}/SKILL.md")" = "---" ] \
  && ok "frontmatter abre com ---" || falha "frontmatter não começa com ---"

NOME=$(sed -n '2,/^---$/p' "${DEST}/SKILL.md" | sed -n 's/^name: *//p')
[ "$NOME" = "anatomy" ] && ok "name: anatomy (bate com a pasta)" || falha "name inválido: '$NOME'"

DESC=$(sed -n '2,/^---$/p' "${DEST}/SKILL.md" | sed -n 's/^description: *//p')
[ -n "$DESC" ] && [ "${#DESC}" -le 1024 ] \
  && ok "description presente (${#DESC} caracteres)" || falha "description vazia ou > 1024 caracteres"

[ -x "${DEST}/scripts/anatomy.sh" ] && ok "anatomy.sh é executável" || falha "anatomy.sh não é executável"

bash -n "${DEST}/scripts/anatomy.sh" && ok "anatomy.sh sem erro de sintaxe" || falha "erro de sintaxe em anatomy.sh"

SAIDA=$(bash "${DEST}/scripts/anatomy.sh" . 2>&1) && echo "$SAIDA" | grep -q "^# Anatomia de:" \
  && ok "anatomy.sh rodou na pasta atual" || falha "anatomy.sh falhou ao rodar"

echo
if [ "$FALHAS" -eq 0 ]; then
  echo "✅ Skill 'anatomy' instalada e testada (${ESCOPO})."
  echo "   Abra o Claude Code e peça: \"me mostra a anatomia deste repositório\"."
  echo
  echo "---- Prévia da saída ----"
  echo "$SAIDA" | head -n 25
else
  echo "❌ ${FALHAS} teste(s) falharam." >&2
  exit 1
fi
