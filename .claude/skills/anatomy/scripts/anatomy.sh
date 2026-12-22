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
