# Projeção do catálogo unificado — bancada Testing

Atualização: 14/12/2026.

## Regra principal
**Sugestão não é associação confirmada.** O Revisor dispõe de sugestões para ajudar a conferência, mas apenas `catalogoAntigo.status = "confirmado"` cria vínculo para migração.

O módulo `testing/projecao-catalogos.mjs`:
- Recebe o catálogo antigo `catalogo.json` (Coletânea, Avulsos, CIA), os itens de 2027 e as revisões.
- Usa a `chaveAntiga` real sempre que disponível; vínculo numerado legado pode ser identificado por número antigo.
- Exige `chaveAntiga` para AVULSO confirmado; títulos iguais não provam identidade.
- Rejeita associações duplicadas, IDs/números repetidos e links confirmados que não possam ser localizados.
- Mantém o identificador original da música ao trocar de coletânea.
- Cria linhas separadas de 2027 quando a associação ainda não foi confirmada.
- Mantém CIA separada e Avulsos intactos quando não possuem vínculo 2027.
- Na projeção 2027, classifica a antiga Coletânea ainda sem vínculo como **Sem vínculo**, não como **Removidos**. `Removidos` só deve ser usado quando todas as correspondências tiverem sido conferidas.

## Por que "Sem vínculo" é necessário
Atualmente o Revisor possui sugestões automáticas **pendentes**. A falta de correspondência confirmada não demonstra que a música foi retirada da nova edição. Marcar prematuramente como Removidos geraria um catálogo enganoso.

## Escopo
Este módulo é um passo técnico intermediário. Não muda a `main`, o histórico de culto, o JSON de revisão no Drive ou a aplicação da igreja. **Não deve ser publicado para os usuários da igreja enquanto a revisão manual estiver em andamento.**

## Verificação
Arquivo `testing/projecao-catalogos.test.mjs` cobre:
- respeito a sugestões pendentes;
- manutenção do ID antigo e conversão por edição;
- Avulsos homônimos e obrigação da chave real;
- exclusividade 1:1;
- status `Sem vínculo` até conclusão da revisão;
- CIA inalterada;
- duplicidade de IDs/números.

Workflow: `.github/workflows/testing-checks.yml`, com testes anteriores e de projeção. A execução do commit `dd84e1da949e6086f3d7136f4ccd777d8fc6d2f2` foi confirmada com conclusão **success** pelo GitHub Actions.

## Próximo desenvolvimento
1. Registrar tratamento de exibição dos perfis (Instrumentista/Projeção/Obreiro) sem persistir escolha de edição dentro do histórico.
2. Preparar camada adaptadora entre backend Testing, dados fictícios e o novo modelo, proibindo URL e ID de produção.
3. Publicar a interface Testing em arquivo do Drive separado, servida por Apps Script Testing independente, após validar o isolamento.
4. Unir o fluxo de revisão manual e a projeção apenas quando a consistência das associações estiver comprovada.

Toda integração futura deve reler o estado atual do Revisor e preservar decisões humanas já registradas.

## Bloqueio confirmado pelo usuário — 14/12/2026

**Não integrar o catálogo unificado ao aplicativo enquanto o usuário não tiver terminado todas as correspondências no Revisor.** A projeção desenvolvida é apenas uma estrutura e testes isolados no GitHub com dados fictícios. Não promover, importar, gerar Removidos definitivos, ativar catálogo duplo no app nem tocar no histórico real até a conclusão das associações e autorização do usuário.

O usuário continua revisando a associação manualmente. Neste momento, a entrega imediata foi exclusivamente o botão flutuante `Próximo louvor →` no Revisor do Drive (arquivo canônico mesmo ID, backup HTML `1kVwQ8khfLKBsRjjMAlVXPGl_6ehfhk1l`). Publicação relida e JS validado; ainda depende de teste manual no navegador.
