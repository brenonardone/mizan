# Mizan

Contador de calorias, controle de peso e registro de treino. Pessoal, em português, funciona offline e pode ser instalado no celular (PWA). Os dados ficam só no aparelho (localStorage).

## Arquivos

```
index.html                    app completo (HTML, CSS e JS)
manifest.json                 dados para instalar na tela inicial
sw.js                         service worker (offline)
icons/                        ícones SVG e PNG
fonts/                        IBM Plex Sans (licença OFL), servida localmente para funcionar offline
.github/workflows/pages.yml   publicação automática no GitHub Pages
```

## Publicar

1. Crie um repositório no GitHub (ex.: `mizan`).
2. Suba estes arquivos na branch `main`:
   ```bash
   git add . && git commit -m "Mizan" && git push origin main
   ```
3. No repositório, vá em **Settings > Pages > Source** e escolha **GitHub Actions**.
4. Aguarde a ação "Publicar no GitHub Pages" terminar (aba **Actions**).
5. Abra a URL: `https://SEU-USUARIO.github.io/mizan/`.

## Instalar no celular

- **Android (Chrome):** abra a URL, menu ⋮ > **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** abra a URL, toque em Compartilhar > **Adicionar à Tela de Início**.

## Dicas

- O app calcula as calorias: busque o alimento (ex.: "arroz"), escolha a medida (gramas, colher, unidade, fatia…) e a quantidade. A tabela embutida tem cerca de 150 alimentos com valores aproximados (base TACO). Se não achar, digite as calorias do rótulo.

- **Refeições:** a lista padrão fica em **Ajustes > Refeições** (adicionar, remover, reordenar). Para mudar um dia só, toque em **Editar** na lista de refeições de Hoje ou em **Adicionar refeição**.
- **Treino:** registre exercícios com séries, repetições e carga (ou tempo/duração). O gasto é estimado por MET × peso × tempo, descontando o repouso (Compendium of Physical Activities); dá para informar as calorias do relógio. Salve o treino como rotina, escolha os dias da semana e registre com um toque. Por padrão, o gasto soma à meta do dia (desligue em **Ajustes > Treino**).
- **Sincronização com o GitHub (Ajustes > Sincronização):** grava `dados.json` na branch `dados` do repositório, poucos segundos depois de cada alteração, e busca as mudanças ao abrir o app. Use um token *fine-grained* com acesso só ao repositório e permissão **Contents: Read and write**; ele fica só no aparelho. Depois de limpar o navegador ou trocar de celular, conecte de novo para recuperar tudo. Cada sincronização vira um commit, então versões antigas ficam no histórico da branch. **Atenção:** se o repositório for público, qualquer pessoa pode ver o arquivo no github.com (ele não aparece no site do app).
- Para testar os gráficos: **Ajustes > Carregar exemplo**.
- Faça backup em **Ajustes > Exportar JSON** de vez em quando.
- Ao publicar uma versão nova, mude `VERSAO` em `sw.js` para os aparelhos pegarem a atualização.
- Para testar localmente: `python3 -m http.server` e abra `http://localhost:8000`.

## Biblioteca de exercícios

A aba Treino tem uma biblioteca com mais de 900 exercícios, com busca e filtros por músculo, equipamento, nível e categoria. A base vem da [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (domínio público), traduzida para o português, e as imagens são carregadas do GitHub e guardadas no aparelho conforme você as abre. Para gerar `exercicios/biblioteca.json` de novo: baixe `dist/exercises.json` da base e rode `python3 -I ferramentas/fedb/gerar.py caminho/do/exercises.json`.
