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
