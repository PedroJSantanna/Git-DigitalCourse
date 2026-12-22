#!/usr/bin/env bash
# test_anatomy.sh — instala e testa a skill "anatomy" (github.com/wheresryan22/anatomy).
#
# A skill gera figuras isométricas interativas que explicam uma ideia técnica
# como uma máquina física. Exemplo de uso no Claude Code:
#   /anatomy explain how a token bucket rate limiter works, interactive
#
# Uso:
#   bash test_anatomy.sh            # instala no escopo global (~/.claude/skills/anatomy)
#   bash test_anatomy.sh projeto    # instala só na pasta atual (.claude/skills/anatomy)
#
# Rodar de novo atualiza a skill para a versão mais recente.

set -euo pipefail

REPO="https://github.com/wheresryan22/anatomy.git"
ESCOPO="${1:-global}"
case "$ESCOPO" in
  global)  BASE="${HOME}/.claude/skills" ;;
  projeto) BASE="$(pwd)/.claude/skills" ;;
  -h|--help) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
  *) echo "Escopo inválido: '$ESCOPO' (use 'global' ou 'projeto')" >&2; exit 2 ;;
esac
DEST="${BASE}/anatomy"

command -v git >/dev/null || { echo "Erro: git não está instalado." >&2; exit 1; }

# ---------------------------------------------------------------- instalar
echo "==> Instalando a skill 'anatomy' em: ${DEST}"
mkdir -p "$BASE"
if [ -d "${DEST}/.git" ] && git -C "$DEST" remote get-url origin 2>/dev/null | grep -q "wheresryan22/anatomy"; then
  echo "    Já instalada: atualizando..."
  git -C "$DEST" pull --ff-only --quiet
elif [ -e "$DEST" ]; then
  BACKUP="${DEST}.bak.$(date +%Y%m%d%H%M%S)"
  echo "    Já existe outra 'anatomy' nesse lugar: movendo para ${BACKUP}"
  mv "$DEST" "$BACKUP"
  git clone --depth 1 --quiet "$REPO" "$DEST"
else
  git clone --depth 1 --quiet "$REPO" "$DEST"
fi
echo "    Versão: $(git -C "$DEST" log -1 --format='%h %s')"

# ------------------------------------------------------------------ testes
echo "==> Testando a instalação"
FALHAS=0
ok()    { echo "  [ok]    $1"; }
aviso() { echo "  [aviso] $1"; }
falha() { echo "  [FALHA] $1"; FALHAS=$((FALHAS+1)); }

[ -f "${DEST}/SKILL.md" ] && ok "SKILL.md existe" || falha "SKILL.md ausente"

NOME=$(sed -n '2,/^---$/p' "${DEST}/SKILL.md" 2>/dev/null | sed -n 's/^name: *//p')
[ "$NOME" = "anatomy" ] && ok "name: anatomy" || falha "name inesperado no SKILL.md: '$NOME'"

for d in kit examples references scripts; do
  [ -d "${DEST}/$d" ] && ok "pasta $d/ presente" || falha "pasta $d/ ausente"
done

# A skill precisa de Node.js 20.10+ para montar as figuras.
if command -v node >/dev/null; then
  V=$(node -p 'process.versions.node')
  if node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||(a===20&&b>=10)?0:1)'; then
    ok "Node.js $V (precisa de 20.10+)"
    # Teste de fumaça: monta o menor exemplo e confere se gerou o HTML.
    TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
    cp -r "${DEST}/." "$TMP/"
    if (cd "$TMP" && node examples/dial-indicator/build.mjs >/dev/null 2>"$TMP/err.log") \
       && ls "$TMP"/examples/dial-indicator/*.html >/dev/null 2>&1; then
      ok "exemplo dial-indicator montado (gera HTML)"
    else
      falha "não consegui montar o exemplo dial-indicator: $(tail -n 3 "$TMP/err.log" 2>/dev/null)"
    fi
  else
    falha "Node.js $V é antigo demais; instale a versão 20.10 ou mais nova"
  fi
else
  falha "Node.js não encontrado; instale a versão 20.10 ou mais nova (https://nodejs.org)"
fi

command -v google-chrome >/dev/null || command -v chromium >/dev/null || command -v chromium-browser >/dev/null \
  || [ -d "/Applications/Google Chrome.app" ] \
  && ok "Chrome/Chromium encontrado (usado nas verificações)" \
  || aviso "Chrome/Chromium não encontrado; a skill funciona, mas pula as verificações visuais"

echo
if [ "$FALHAS" -eq 0 ]; then
  echo "✅ Skill 'anatomy' instalada e testada (${ESCOPO})."
  echo "   Reinicie o Claude Code e use, por exemplo:"
  echo "   /anatomy explain how a token bucket rate limiter works, interactive"
else
  echo "❌ ${FALHAS} teste(s) falharam." >&2
  exit 1
fi
