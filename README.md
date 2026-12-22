# Mizan

Contador de calorias e controle de peso diário. Pessoal, em português, funciona offline e pode ser instalado no celular (PWA). Os dados ficam só no aparelho (localStorage).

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

- Para testar os gráficos: **Ajustes > Carregar exemplo**.
- Faça backup em **Ajustes > Exportar JSON** de vez em quando.
- Ao publicar uma versão nova, mude `VERSAO` em `sw.js` para os aparelhos pegarem a atualização.
- Para testar localmente: `python3 -m http.server` e abra `http://localhost:8000`.
