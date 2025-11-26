## Requisitos (pré-requisitos)
- Node.js (recomendado: 16+).

## Instalação
A partir da raiz do projeto, execute:

```powershell
npm install
```

---

## Compilar (TypeScript → JavaScript)
Compile o projeto TypeScript para a pasta `src/js` com:

```powershell
npx tsc -p .\tsconfig.json
```

---

## Executar a aplicação
Após compilar, execute o entrypoint gerado:

```powershell
node .\src\js\app\app.js
```

O sistema é interativo via terminal (prompt). Para sair a qualquer momento, use `Ctrl+C`.

---
