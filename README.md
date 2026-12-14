<h1 align="center">Extrato Inteligente</h1>

<p align="center">
  Envie o extrato do seu banco (OFX ou CSV) e veja para onde foi o seu dinheiro.<br>
  Os gastos são categorizados sozinhos e <strong>tudo roda no navegador: o extrato não sai do seu computador</strong>.
</p>

<p align="center">
  <a href="https://almeideca.github.io/extrato-inteligente/"><strong>Usar agora →</strong></a>
</p>

<p align="center">
  <a href="https://github.com/Almeideca/extrato-inteligente/actions/workflows/ci.yml"><img src="https://github.com/Almeideca/extrato-inteligente/actions/workflows/ci.yml/badge.svg" alt="Testes e publicação"></a>
  <img src="https://img.shields.io/badge/React-19-2b44ff?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-strict-2b44ff?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/testes-54_passando-ffd23f" alt="54 testes">
  <img src="https://img.shields.io/badge/licença-MIT-lightgrey" alt="Licença MIT">
</p>

---

## O que faz

- **Lê o extrato** em **OFX** (o formato que quase todo banco exporta, nas versões 1.x e 2.x) ou em **CSV**.
- **Categoriza cada lançamento** sozinho: mercado, alimentação, transporte, moradia, saúde, assinaturas, Pix e mais.
- **Aprende com você**: trocou a categoria de "UBER *TRIP 1234"? Todos os lançamentos parecidos mudam juntos, e a correção fica salva no navegador.
- **Mostra o mês** em números e gráficos: quanto sobrou ou faltou, para onde foi o dinheiro, gastos por dia com a média e os maiores gastos.
- **Exporta** o extrato já categorizado em CSV, pronto para abrir no Excel.

## Privacidade

Não existe servidor. O arquivo é lido pelo próprio navegador (`File.arrayBuffer()`), processado em JavaScript e nunca é enviado para lugar nenhum. As únicas coisas guardadas são as suas correções de categoria, no `localStorage` do seu navegador.

## Detalhes que dão trabalho

| Problema | Como foi resolvido |
|---|---|
| OFX 1.x é SGML: muitas tags **não fecham** | O leitor pega o valor até o próximo `<` ou fim de linha, e funciona igual com OFX 2.x (XML) |
| Bancos brasileiros exportam em **Windows-1252** e os acentos quebram ("PÃ£o de AÃ§Ãºcar") | Detecta `CHARSET:1252` no cabeçalho, ou bytes inválidos em UTF-8, e decodifica com `TextDecoder('windows-1252')` |
| Valores em formatos diferentes: `1.234,56`, `-1234.56`, `(12,30)`, `12,30-` | Uma única função converte tudo para **centavos inteiros**, sem erro de arredondamento |
| CSV de cada banco tem colunas diferentes | Detecta o separador (`;`, `,` ou tab) e as colunas pelo nome: data, descrição/histórico, valor ou débito + crédito |
| "Mercado Livre" contém a palavra "mercado" | Regras de categoria têm exceções, e a ordem das regras define a prioridade |

## Como rodar

Precisa do **Node.js 20** ou mais novo.

```bash
git clone https://github.com/Almeideca/extrato-inteligente.git
cd extrato-inteligente
npm install
npm run dev      # abre em http://localhost:5173/extrato-inteligente/
npm test         # 54 testes
npm run build    # checagem de tipos + build de produção
```

Para experimentar sem o seu extrato, o app já abre com um [extrato de exemplo](src/exemplo/extrato-exemplo.ofx) de dados fictícios.

## Como está organizado

```
src/
├── lib/                    lógica pura, sem React (e por isso fácil de testar)
│   ├── ofx.ts / csv.ts     leitores de extrato
│   ├── texto.ts            valores, datas, codificação e normalização
│   ├── categorias.ts       regras de categoria e correções do usuário
│   ├── resumo.ts           totais, por categoria, por dia, maiores gastos
│   └── *.test.ts           testes com Vitest
├── componentes/            envio do arquivo, gráficos (Recharts) e tabela
└── App.tsx
```

O GitHub Actions roda os testes e o build a cada push e publica o site no GitHub Pages.

## Próximos passos

- [ ] Comparar com o mês anterior
- [ ] Ler a fatura do cartão de crédito
- [ ] Metas de gasto por categoria
- [ ] Criar regras próprias (ex.: "tudo que tiver ACADEMIA é Saúde")

## Autor

Feito por **Gustavo Lourenço**. [Portfólio](https://almeideca.github.io) · [LinkedIn](https://www.linkedin.com/in/gustavo-almeida-421711200) · [GitHub](https://github.com/Almeideca)
