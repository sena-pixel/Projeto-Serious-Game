# 🔒 PROTOCOLO BUNKER: ENIGMA

> *"Tenho trinta dias antes que o oxigênio acabe. Preciso decifrar o código... antes que a escuridão deste bunker leve o que resta da minha sanidade."*

![HTML5](https://img.shields.io/badge/HTML5-Canvas_480x270-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-Pixel_UI-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/Dependências-Zero-48A868?style=for-the-badge)

**Protocolo Bunker: Enigma** é um jogo narrativo de investigação, mistério psicológico e criptografia em *pixel art* (16×16) desenvolvido inteiramente em HTML5, CSS3 e JavaScript puro. Preso no Subsolo 04 sem memória de quem você é, você tem **30 dias** para decifrar poemas herméticos, operar equipamentos antigos e destrancar a Porta Blindada.

---

## 📖 Sinopse

Você desperta em um bunker de concreto frio vestindo um jaleco manchado de fuligem. A porta de aço blindado não cede, o ar fica mais denso a cada hora e as únicas pistas foram deixadas em versos cifrados entre seu diário, arquivos rasgados da biblioteca e transmissões de ondas curtas.

Quanto mais você dorme para recuperar suas forças, mais o bunker muda — alterando frequências e reescrevendo os enigmas à sua volta.

---

## 🧩 Mecânicas Principais

### 1. Criptografia em Três Etapas (Frequências Dinâmicas)
A cada ciclo, o bunker opera em uma de cinco frequências (**ALFA**, **BETA**, **GAMA**, **DELTA** ou **EPSILON**). Para descobrir a combinação dos 3 rotores da **Máquina de Enigma**, você precisa combinar pistas de diferentes salas com **O Códice do Vigia**:

1. **O Pulso do Fio (Receptor de Ondas Curtas):** Escute e converta o sinal telegráfico em Código Morse para descobrir o deslocamento numérico ($N$).
2. **A Lei do Pêndulo (Biblioteca & Arquivos):** Aplique o deslocamento $N$ sobre a tríade de runas arquivadas — recuando as extremidades para o **Poente** ($-N$) e avançando a letra central para o **Levante** ($+N$).
3. **Os Doze Selos (O Códice do Vigia):** Associe as três letras da palavra revelada aos selos correspondentes e insira seus pesos numéricos (`0` a `9`) nos cilindros de latão.

### 2. Ciclo de 30 Dias, Sanidade & Iluminação Dinâmica
* **Lanterna com Raycasting:** A visibilidade do bunker é calculada em tempo real por linha de visão e encolhe conforme sua sanidade cai.
* **Episódios Dissociativos:** A solidão e a perda de memória disparam pensamentos intrusivos que questionam sua própria identidade e suas ações.
* **Risco ao Dormir:** Descansar na Cama de Ferro restaura 100% da sanidade e reinicia o relógio diário, mas avança o calendário rumo ao **Dia 30/30** e **rotaciona automaticamente a frequência cifrada** do bunker.

### 3. Restauração de Identidade
Na sala sul-leste, examine a **Ficha Médica & Crachá** carbonizado e resolva os enigmas numéricos em algarismos romanos para abrir o **Cofre de Identidade**, recuperando seu nome verdadeiro e **+35% de sanidade**.

### 4. Cinemáticas e Múltiplos Finais
* **Abertura Cinemática (42s):** Sequência introdutória com narração em português, legendas sincronizadas e fallback procedural em *pixel art*.
* **Final Bom — O Despertar do Experimento:** Destranque a Porta Blindada antes do fim do prazo e descubra a verdade por trás do Subsolo 04.
* **Final Ruim — Silêncio no Dia 30/30:** Esgote o prazo ou a sanidade e acompanhe a narração da última carta deixada junto à porta selada.

---

## 🎮 Controles

| Tecla | Ação |
| :--- | :--- |
| **`W` `A` `S` `D`** ou **`Setas`** | Movimentar o personagem pelo bunker |
| **`E`** ou **`Espaço`** | Interagir com objetos / Avançar diálogos |
| **`J`** ou **`Tab`** | Abrir o **Diário do Operador** |
| **`L`** | Abrir **O Códice do Vigia** (leitura lado a lado com os poemas) |
| **`C`** | Alternar zoom da câmera (*Geral*, *Close-Up*, *Macro*) |
| **`ESC`** | Fechar janelas ou pular cenas cinemáticas |

---

## 📁 Estrutura do Projeto

```text
protocolo_bunker_enigma/
├── index.html                  # Estrutura da interface, HUD, modais e telas finais
├── style.css                   # Estilização retrô, pergaminhos, cartinhas e layout responsivo
├── game.js                     # Motor do jogo, raycasting, áudio procedural, enigmas e cinemáticas
├── README.md                   # Documentação do projeto
└── assets/
    ├── final_bom.mp4           # Vídeo da cinemática do Final Bom
    ├── derrota_30_dias.mp4     # Vídeo da cinemática do Final Ruim
    └── narracao_derrota.mp3    # Narração em voz do Final Ruim
