# Lista de Louvores — bancada Testing

**Estado:** preparação técnica; nenhum código da versão oficial foi alterado.

## Regra de ouro
O site atualmente usado pela igreja e a planilha de histórico **não** são alvos do Testing. O branch `main` foi deixado intacto. O branch `testing` é uma cópia do repositório GitHub existente, **não uma confirmação de que o código no GitHub corresponde à implantação atual do Apps Script**. Antes de publicar, comparar ambas as versões e preservar backups do HTML, Apps Script e dados atuais.

## Decisões combinadas
- Um catálogo unificado derivado do catálogo antigo: `idInterno`, `numeroAntigo`, `numero2027`, `titulo`. Não usar a posição da linha como identidade.
- Associação manual pelo Revisor, **principalmente pelos títulos**; não fazer associação automática definitiva por semelhança de nome. Letras e cifras são etapas futuras.
- Exibição e busca por número respeitam a edição escolhida. A ordenação numérica também.
- Sem `numero2027` mas com `numeroAntigo`: categoria **Removidos**, sem numeração principal; mostrar `(Antigo nº N)` abaixo.
- Mesmo louvor, mesma identidade em ambas as edições, inclusive para histórico de utilização e indicadores de última vez.
- Conversão de números **somente Montagem e Lista**. No Histórico, guardar e apresentar um retrato imutável: números, títulos e a edição usada no registro.
- Alternador visível na Montagem e Lista. Padrão inicial: Instrumentista = antigo; Projetor = 2027; Obreiro ainda não definido. A escolha individual prevalece sobre o padrão.
- Perfil pessoal separado da função; preferências locais no Testing, sincronização por pessoa a definir quando integrar ao backend.
- Testar localmente, sem gravar no Google Sheets real. Publicação só depois da aprovação.

## Estrutura de dados proposta
```json
{
  "idInterno": "l:chave-estavel-da-coletanea-antiga",
  "numeroAntigo": 125,
  "numero2027": 347,
  "titulo": "Exemplo"
}
```
Números ausentes ficam `null`. Músicas exclusivas da edição nova recebem `idInterno` próprio, que não é um número de página nem a posição na lista. Um ID antigo existente no catálogo GitHub (`key`) deve ser mantido caso esteja realmente em uso; confirmar contra backend antes de qualquer migração.

## Pontos de atenção antes de migrar
1. Os arquivos do GitHub parecem uma versão estática com catálogo `catalogo.json`; as conversas mais recentes mencionam Apps Script e Google Sheets. Identificar e **comparar** a fonte oficial em execução antes de escolher qual será congelada.
2. Evitar duplicar/remover registros existentes por engano. A migração precisa ser reversível e não deve reescrever o histórico.
3. Evitar associação de um número antigo com dois novos (ou vice-versa), sem análise explícita.
4. Não substituir histórico real pela base fictícia do Testing.
5. O botão de atualização exigirá um pequeno processo local; o navegador sozinho não substitui arquivos do Windows. Ele será implantado depois da base de testes.

## Validação inicial disponível
`node --test testing/catalogo-unificado.test.mjs`

O módulo `testing/catalogo-unificado.mjs` já contém regras puras de numeração, ordenação, busca e validação, independentes do site oficial. **Ainda não foi acoplado à interface.**
