# Louvores — documentação do projeto

Este repositório mantém a PWA de repertórios para os cultos e artefatos de desenvolvimento da Coletânea 2027.

## Onde está cada coisa

- **`main`**: código do frontend publicado pelo GitHub Pages. Não assumir que arquivos do GitHub sejam idênticos ao backend Apps Script efetivamente implantado.
- **`testing`**: documentação técnica e bancada de preparação, com arquivos que não devem ser copiados automaticamente para `main` ou Live.
- [Plano e decisões de continuidade](docs/PLANO-TESTING.md)
- [Apps Script — Testing, publicação e cautelas](docs/APPS-SCRIPT-TESTING.md)
- [Migração da Coletânea 2027](docs/migracao-coletanea-2027.md)
- [Revisor de Letras 2027 — checklist e fontes oficiais](docs/REVISOR-LETRAS-2027.md)
- [Perfis e permissões](testing/README-REGISTROS-PERMISSOES.md)
- [Pacote e riscos de Live](release/README-LIVE.md)
- [Relatório de preparação](testing/RELATORIO-PRE-MAIN-2026-12-15.md)

## Precauções

O **Revisor de Letras** é mantido diretamente em arquivos HTML/JSON no **Google Drive**, não em `main/index.html`. Seus dados não são a mesma coisa que a planilha de cultos. O texto musical é conferido contra o PPTX oficial; a estrutura, contra o OCR conservado no HTML. Antes de alterar qualquer arquivo oficial, fazer backup, confirmar o ID e validar o resultado no Drive e no navegador.

Este README foi atualizado apenas na branch `testing`; não é uma publicação do aplicativo.
