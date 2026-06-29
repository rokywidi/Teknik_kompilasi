#!/usr/bin/env node
/**
 * JAWA COMPILER - Entry Point CLI
 * ===============================
 * Cara pakai:
 *   node src/index.js <file.jawa>
 *   node src/index.js <file.jawa> --tokens
 *   node src/index.js <file.jawa> --ast
 *   node src/index.js <file.jawa> --semantic
 *   node src/index.js <file.jawa> --out output.js
 *   node src/index.js <file.jawa> --all
 */

const fs = require("fs");
const { Lexer } = require("./lexer/lexer");
const { Parser } = require("./parser/parser");
const { ASTPrinter } = require("./ast/ast");
const { SemanticAnalyzer } = require("./semantic/semantic");
const { Optimizer } = require("./optimizer/optimizer");
const { CodeGenerator } = require("./codegen/codegen");

const C = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  bold: "\x1b[1m",
  gray: "\x1b[90m",
};
const clr = (color, text) => `${color}${text}${C.reset}`;

function showHelp() {
  console.log(`
${clr(C.bold + C.cyan, "Compiler Basa Jawa -> JavaScript")}

${clr(C.bold, "Cara Pakai:")}
  node src/index.js <file.jawa> [pilihan]

${clr(C.bold, "Pilihan:")}
  --tokens     Tampilake daftar token saka Lexer
  --ast        Tampilake Abstract Syntax Tree
  --semantic   Tampilake laporan analisis semantik
  --optimize   Tampilake statistik optimasi
  --out <file> Simpen output JavaScript menyang file
  --all        Tampilake kabeh tahapan
  --help       Tampilake bantuan iki

${clr(C.bold, "Conto:")}
  node src/index.js examples/01_hello.jawa
  node src/index.js examples/04_program_lengkap.jawa --all
  node src/index.js examples/02_factorial.jawa --out output.js

${clr(C.bold, "Ekstensi file:")} .jawa
`);
}

function compile(source, options = {}) {
  const result = {
    tokens: null,
    ast: null,
    semantic: null,
    optimized: null,
    js: null,
    errors: [],
    warnings: [],
    success: false,
  };

  console.log(clr(C.cyan, "\nJawa Compiler - miwiti pipeline...\n"));

  console.log(clr(C.bold, "[ 1/5 ] Lexer - tokenisasi source code..."));
  const lexer = new Lexer(source);
  const { tokens, errors: lexErrors } = lexer.tokenize();
  result.tokens = tokens;

  if (lexErrors.length > 0) {
    console.log(clr(C.red, `  Gagal: ${lexErrors.length} error lexer:`));
    lexErrors.forEach((e) => console.log(clr(C.red, `    ${e.message}`)));
    result.errors.push(...lexErrors);
  } else {
    console.log(clr(C.green, `  OK: ${tokens.length - 1} token digawe`));
  }

  if (options.showTokens) {
    console.log(clr(C.gray, "\n  -- Token List --"));
    tokens.forEach((t) => {
      if (t.type === "EOF") return;
      console.log(
        clr(
          C.gray,
          `  L${String(t.line).padStart(3)}:C${String(t.col).padStart(2)}  ${t.type.padEnd(14)} "${t.value}"`,
        ),
      );
    });
    console.log();
  }

  console.log(clr(C.bold, "[ 2/5 ] Parser - nyusun AST..."));
  const parser = new Parser(tokens);
  const ast = parser.parse();
  result.ast = ast;

  const parseErrors = [...lexErrors, ...parser.errors];
  if (parser.errors.length > 0) {
    console.log(clr(C.red, `  Gagal: ${parser.errors.length} error parser:`));
    parser.errors.forEach((e) => console.log(clr(C.red, `    ${e.message}`)));
    result.errors.push(...parser.errors);
  } else {
    const depth = ASTPrinter.depth(ast);
    const stats = ASTPrinter.stats(ast);
    const nodeCount = Object.values(stats).reduce((a, b) => a + b, 0);
    console.log(
      clr(C.green, `  OK: AST digawe - ${nodeCount} node, kedalaman ${depth}`),
    );
  }

  if (options.showAST) {
    console.log(clr(C.gray, "\n  -- AST --"));
    console.log(ASTPrinter.print(ast));
  }

  console.log(clr(C.bold, "[ 3/5 ] Semantic Analysis..."));
  const sem = new SemanticAnalyzer();
  sem.analyze(ast);
  const semReport = sem.getReport();
  result.semantic = semReport;

  semReport.warnings.forEach((w) => {
    console.log(clr(C.yellow, `  Piweling: ${w}`));
    result.warnings.push(w);
  });
  if (semReport.errors.length > 0) {
    semReport.errors.forEach((e) => {
      console.log(clr(C.red, `  Gagal: ${e.message}`));
      result.errors.push(e);
    });
  } else {
    const fnNames = Object.keys(semReport.functions);
    console.log(
      clr(
        C.green,
        `  OK: Semantik valid - ${semReport.symbolCount} simbol, ${fnNames.length} fungsi${fnNames.length ? ": " + fnNames.join(", ") : ""}`,
      ),
    );
  }

  if (options.showSemantic) {
    console.log(clr(C.gray, "\n  -- Laporan Semantik --"));
    console.log("  Fungsi:", JSON.stringify(semReport.functions, null, 2));
  }

  console.log(clr(C.bold, "[ 4/5 ] Optimizer - ngoptimasi AST..."));
  const optimizer = new Optimizer();
  const optimizedAst = optimizer.optimize(JSON.parse(JSON.stringify(ast)));
  result.optimized = optimizedAst;
  const optStats = optimizer.getStats();

  const totalOpt =
    optStats.constantsFolded +
    optStats.identitiesRemoved +
    optStats.deadCodeRemoved;
  console.log(clr(C.green, `  OK: ${totalOpt} optimasi diterapake`));
  console.log(clr(C.gray, `    Constant folding: ${optStats.constantsFolded}`));
  console.log(
    clr(C.gray, `    Identity elim:    ${optStats.identitiesRemoved}`),
  );
  console.log(clr(C.gray, `    Dead code elim:   ${optStats.deadCodeRemoved}`));

  if (options.showOptimize) {
    console.log(clr(C.gray, "\n  -- AST Sawise Optimasi --"));
    console.log(ASTPrinter.print(optimizedAst));
  }

  console.log(clr(C.bold, "[ 5/5 ] Code Generator - nggawe JavaScript..."));

  if (parseErrors.length > 0 || semReport.errors.length > 0) {
    console.log(clr(C.red, "  Gagal: code generation dilewati amarga ana error"));
  } else {
    const codegen = new CodeGenerator({ header: true });
    const js = codegen.generate(optimizedAst);
    result.js = js;
    result.success = true;

    const lines = js.split("\n").length;
    console.log(clr(C.green, `  OK: JavaScript digawe - ${lines} baris`));

    if (options.outFile) {
      fs.writeFileSync(options.outFile, js, "utf8");
      console.log(clr(C.green, `\n  OK: Disimpen menyang: ${options.outFile}`));
    }

    if (!options.outFile || options.showAll) {
      console.log(clr(C.gray, "\n-- Output JavaScript ------------------------"));
      console.log(js);
      console.log(clr(C.gray, "---------------------------------------------"));
    }
  }

  console.log();
  if (result.success) {
    console.log(clr(C.green + C.bold, "Compile SUKSES!"));
  } else {
    console.log(
      clr(C.red + C.bold, `Compile GAGAL - ${result.errors.length} error`),
    );
  }
  console.log();

  return result;
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help")) {
    showHelp();
    return;
  }

  const filePath = args[0];
  if (!fs.existsSync(filePath)) {
    console.error(clr(C.red, `File ora ketemu: ${filePath}`));
    process.exit(1);
  }

  const source = fs.readFileSync(filePath, "utf8");
  const options = {
    showTokens: args.includes("--tokens") || args.includes("--all"),
    showAST: args.includes("--ast") || args.includes("--all"),
    showSemantic: args.includes("--semantic") || args.includes("--all"),
    showOptimize: args.includes("--optimize") || args.includes("--all"),
    showAll: args.includes("--all"),
    outFile: null,
  };

  const outIdx = args.indexOf("--out");
  if (outIdx !== -1 && args[outIdx + 1]) {
    options.outFile = args[outIdx + 1];
  }

  const result = compile(source, options);
  process.exit(result.success ? 0 : 1);
}

main();

module.exports = { compile };
