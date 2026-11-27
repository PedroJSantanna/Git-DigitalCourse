# Auditoria técnica e artística: animation-skill e "O Cachecol Vermelho"

Data: 27/11/2026. Todas as imagens citadas estão nesta pasta (`auditoria/`).

## 1. Leitura da skill (inventário completo)

| Arquivo | O que faz | Observações |
|---|---|---|
| `SKILL.md` | Fluxo de 8 etapas: checagem, briefing, bíblia de estilo, roteiro, desenho em canvas, som, render, folha de contato, entrega | Supõe uma única técnica: desenhar tudo em código (canvas 2D). Não pede para analisar se essa técnica alcança o estilo. |
| `README.md` | Instalação e uso | Promete "estilo das referências" sem dizer o limite do desenho procedural. |
| `template.html` | Exemplo de 2 s (lua sobre lago) com o contrato `FILM`/`seek` | Formas simples; é o modelo que a skill manda copiar. |
| `template-audio.html` | Pad + whoosh com OfflineAudioContext | Funciona. |
| `scripts/render.mjs` | Playwright → PNG por quadro → ffmpeg (H.264/AAC); áudio em WAV; `join` | Chromium sem `--allow-file-access-from-files`: **WebGL não consegue carregar texturas do disco** (testado: `SecurityError`). |
| `scripts/sheet.mjs` | Folha de contato ou quadro único | Mesmo problema de WebGL. |
| `scripts/package.json` | Dependência única: Playwright 1.65.1 | Neste ambiente usei o Playwright já instalado (link simbólico). |

Não há ferramentas de verificação de qualidade além da folha de contato. Não há técnica para animar arte existente.

## 2. As etapas previstas foram executadas?

| Etapa | V1 (desenho em código) | V2 (pintura recortada) |
|---|---|---|
| Checagem + smoke test | Sim | Sim |
| Bíblia de estilo | Sim, mas descritiva; não levou a escolher a técnica | Não reescrita |
| Roteiro + `timeline.js` | Sim | Só `timeline.js` |
| Desenho | Sim | Sim |
| Som | Sim | Sim |
| Render por cena (para corrigir só uma cena) | **Não** (render único) | **Não** |
| Folha de contato e correção | 2 rodadas parciais; defeitos deixados (passagens "brancas" em 17 s e 25 s, rastro em 21 s) | 1 rodada; render final interrompido |
| Até 3 rodadas | **Não** | **Não** |
| Prova de qualidade além de "o código rodou" | **Não existia na skill** | **Não** |

## 3. Ferramentas, recursos e dependências ausentes

| Falta | Efeito | Situação |
|---|---|---|
| Modelo de segmentação (rembg/U2-Net) | Recortes feitos à mão por polígonos → bordas aproximadas | Instalação bloqueada pela política deste ambiente (`pip install rembg` negado). `onnxruntime` existe, mas falta o modelo. |
| Estimativa de profundidade / inpainting por IA | Profundidade e preenchimento feitos à mão | Não disponível |
| GPU | WebGL roda em CPU (SwiftShader) | Mede-se ~2,2 quadros/s a 1080×1920 (240 quadros em 110 s) |
| Modelo gerador de imagem/vídeo | Impossível criar poses novas no nível da pintura | Fora do escopo da skill e não disponível |
| Técnica de "rig" (malha deformável) na skill | V1/V2 sem movimento orgânico | **Criada nesta auditoria** (`animation-skill-v2/examples/living-painting`) |
| Ferramentas de QA (movimento, fidelidade, closes) | Qualidade não medida | **Criadas** (`tools/motion.py`, `tools/capture.mjs`, `tools/strip.py`) |
| Flag do Chromium para WebGL com arquivos locais | Texturas bloqueadas | **Corrigido** e testado em `animation-skill-v2/scripts` |
| scipy, OpenCV, scikit-image | Sem filtros prontos | Usei apenas numpy + Pillow |

## 4. Análise da imagem de referência

- **Técnica**: pintura digital que imita guache e pincel seco, no estilo de ilustração de livro infantil e de key art de animação. Os rostos têm acabamento fino (brilho nos olhos, sardas, rubor); roupas e pelo são pinceladas soltas e rasgadas; o fundo é feito de pinceladas largas e diagonais.
- **Texturas**: respingos de "sal" claros por toda a cena, com mais força no chão; grão de papel; bordas de tecido rasgadas; pelo em pincel seco com pontas claras.
- **Iluminação**: luz difusa e quente vindo de cima, ambiente frio azul-ardósia. O contraste quente/frio separa as figuras do fundo. Não há sombras duras, e os cabelos e o pelo têm uma leve auréola.
- **Cor (medida)**: saturação média de 0,41 no rosto e 0,23 no cão; contraste local de 35 e 45.
- **Profundidade**: três planos. Fundo de pinceladas, figuras no meio e o monte de neve com spray à frente. A atmosfera vem dos respingos.
- **Composição**: câmera baixa (heroica). Os dois olham para cima e para a direita, para algo fora do quadro, o que implica narrativa. Há uma diagonal do cachecol, à esquerda, até o olhar do cão, à direita. As figuras ocupam cerca de 80% da altura.
- **Movimento implícito**: vento da direita para a esquerda (cachecol, cabelo, pelo e spray apontam para lá).
- **Riqueza de detalhe**: alta nos rostos, média nas roupas, baixa no fundo. Essa hierarquia é o que dá acabamento.

## 5. Comparação com a referência (evidências)

`01_comparacao_crops.png` compara referência, V1, V2 e V3 nas mesmas regiões. A nitidez é a variância do Laplaciano e serve para comparar dentro da mesma técnica; na V1 ela sai alta só por causa das bordas duras.

| Versão | Rosto: nitidez / saturação / contraste | Cão: nitidez / saturação / contraste | Diagnóstico visual |
|---|---|---|---|
| Referência | 290 / 0,41 / 35 | 301 / 0,23 / 45 | — |
| V1 desenho em código | 626 / 0,53 / 42 | 1139 / 0,24 / 58 | Formas chapadas de "papel recortado", rosto de boneco, pelo em espinhos, baleia esquemática. Não é o estilo. |
| V2 pintura recortada | 218 / 0,52 / 30 | 192 / 0,38 / 38 | Estilo certo, mas com halo no recorte, −25 a −36% de nitidez, saturação +26 a +65% por causa da correção de cor quente. Quase estática. |
| **V3 teste (rig de malha)** | **266 / 0,40 / 34** | **249 / 0,22 / 44** | Sem halo; cor e contraste dentro de 3%; nitidez a 92% e 83% da referência. |

**Movimento** (`04_movimento_v2_vs_v3.png`): câmera travada, sem partículas, mapa de calor da diferença entre quadros mais a energia por região ao longo do tempo.

| | Pixels que nunca mudam | Cachecol | Cabelo | Rosto | Cabeça do cão | Corpo do cão |
|---|---|---|---|---|---|---|
| V2 | **43,8%** | 1,47 | 0,62 | 0,33 | 0,48 | 0,26 |
| V3 | **5,4%** | 2,68 | 0,95 | 0,51 | 0,90 | 0,51 |

Na V2, só o cachecol se move, por meio de senoides fixas; a curva tem um único morro. Na V3, as curvas mostram os eventos do roteiro:
- o cão "ouve" a rajada em 1,7 s;
- a rajada chega em 2,9 s, levantando cachecol e cabelo;
- o menino pisca e ergue o rosto em 4,4 s;
- o cão pisca em 6,4 s e o menino de novo em 7,2 s.

## 6. Métodos investigados

| Método | Resultado aqui |
|---|---|
| Desenho procedural em canvas (V1) | Bom para estilos planos; incapaz de pintura detalhada |
| Recorte em camadas + parallax 2.5D (V2) | Halo, buracos ao mover, bordas duplas; animação mínima |
| **Rig de malha (deformação da pintura inteira com mapas de peso, WebGL2)**, à moda do Live2D ou do Puppet do After Effects | Sem halo, sem buraco; permite cabeça, orelhas, cachecol, cabelo, bolsa, respiração, pelo e piscadas independentes. **Escolhido** |
| Paralaxe por mapa de profundidade | Usado de forma sutil (≤6 px), porque deslocar mais estica as bordas |
| Controladores por molas amortecidas e ruído (em forma fechada) | Antecipação, overshoot e acomodação; fim das senoides em loop |
| Partículas com a "marca" da pintura + passe de máscara | Neve passa por trás e pela frente das figuras; o vento aparece pela densidade |
| Segmentação, profundidade, inpainting ou vídeo por IA | Melhoraria recortes e permitiria poses novas, mas está bloqueado ou indisponível aqui |

## 7. Limitações que impedem chegar mais longe

1. **Uma só pintura = uma só pose e um só ângulo.** O rig dobra, respira, pisca e balança, mas não faz o menino virar, andar nem mostrar outro ângulo. A baleia ou qualquer cena nova precisaria ser desenhada em código, com detalhe menor, ou vir de mais referências pintadas.
2. **Extensão do quadro.** Acima e abaixo da pintura, o céu e o chão são sintéticos (espelhados e borrados). Funcionam fora de foco, não em close.
3. **Recortes à mão.** Os pesos são polígonos suavizados. Uma segmentação automática seria mais precisa, mas a instalação foi negada.
4. **CPU.** Cerca de 7 a 8 minutos para 30 s em 1080×1920. É viável, mas limita iterações.

## 8. Melhorias propostas na skill (implementadas em `animation-skill-v2/`)

- Nova etapa obrigatória: **ler o estilo e escolher a técnica**, com uma tabela que vai de estilo plano (procedural) a pintura detalhada (rig) e a híbrido, sempre informando ao usuário o limite.
- Novo exemplo completo: **`examples/living-painting`**, com rig WebGL2, `make_rig.py` (placa + mapas de peso RGB), controladores por molas e ruído, neve em três profundidades com oclusão e o som.
- **Cena de teste obrigatória** de 5 a 10 s antes do filme.
- **Prova de qualidade** em toda rodada: folha de contato, faixa de closes nos eventos, auditoria de movimento com metas (menos de 10% de pixels congelados e picos nos eventos) e fidelidade com metas (nitidez de 80% ou mais, saturação e contraste dentro de 10%).
- `render.mjs`/`sheet.mjs` com `--allow-file-access-from-files` e SwiftShader, testados.
- Regras aprendidas: mapas de peso sem canal alfa, sem mipmap na placa 2x, sem correção de cor forte na tela inteira, integrar velocidades, chaves de depuração (`cam=fixed`, `fx=off`, `rig=off`).

## 9. Cena de teste (8 s) e rodadas de correção

Arquivo: `animation-v3/out/teste_rig_8s.mp4` (1080×1920, 30 fps, com som).

| Rodada | Defeitos encontrados (evidência) | Correção |
|---|---|---|
| 1 | Varredura de luz estourando em amarelo (4,5–5,0 s); câmera cortando o cão; flocos esticados como "peixes" (`11_primeiro_quadro_rig_r1.png`, folha r1) | Luz em modo screen com ganho menor; nova trajetória de câmera; flocos menos esticados |
| 2 | Fundo arrastado ao lado do cachecol na rajada; "bolhas" cinzentas; cabeças tímidas (`06_detalhes_v3_r2.png`) | Peso do cachecol mais justo; elevação menor; flocos creme; mais amplitude na cabeça do cão e do menino |
| 3 | Pontos regulares no céu sintético; neve fraca na rajada | Extensão sem pontos; camada de rajada |
| 4 | Traços da rajada uniformes como "chuva de régua" (`09_rajada_r4_tracos_de_regua.png`) | Pinceladas secas quebradas, de baixa opacidade, atrás das figuras (`10_rajada_r5_pincel_seco.png`) |
| 5 | Nitidez a 45% da referência (medida) | Causa: mipmap. Desligado → 92% e 83% |

Fraquezas que ainda restam:
- A piscada do menino só desliza a pele da pálpebra, sem uma linha de cílios.
- Alguns flocos próximos ainda ficam acinzentados sobre áreas escuras.
- O céu acima da pintura é sintético.
- Os movimentos de cabeça são pequenos (até cerca de 7°), porque mais que isso deforma o pescoço.
