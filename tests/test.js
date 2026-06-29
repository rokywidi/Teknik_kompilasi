/**
 * TEST SUITE - Compiler Basa Jawa
 * Menguji semua komponen pipeline
 */

const { Lexer } = require("../src/lexer/lexer");
const { Parser } = require("../src/parser/parser");
const { ASTPrinter } = require("../src/ast/ast");
const { SemanticAnalyzer } = require("../src/semantic/semantic");
const { Optimizer } = require("../src/optimizer/optimizer");
const { CodeGenerator } = require("../src/codegen/codegen");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  OK ${name}`);
    passed++;
  } catch (e) {
    console.log(`  GAGAL ${name}`);
    console.log(`    ${e.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "Assertion failed");
}

function compileCode(src) {
  const { tokens } = new Lexer(src).tokenize();
  const parser = new Parser(tokens);
  const ast = parser.parse();
  const sem = new SemanticAnalyzer();
  sem.analyze(ast);
  const opt = new Optimizer();
  const optAst = opt.optimize(JSON.parse(JSON.stringify(ast)));
  const codegen = new CodeGenerator({ header: false });
  const js = codegen.generate(optAst);
  return {
    tokens,
    ast,
    optAst,
    js,
    parseErrors: parser.errors,
    semWarnings: sem.warnings,
  };
}

console.log("\n====================================");
console.log("  Test Suite Compiler Basa Jawa");
console.log("====================================\n");

console.log("-- 1. Lexer --");

test("Tokenisasi keyword isi", () => {
  const { tokens } = new Lexer("isi x = 10").tokenize();
  assert(tokens[0].type === "VAR", "Token pertama harus VAR");
  assert(tokens[1].type === "IDENT", "Token kedua harus IDENT");
  assert(tokens[2].type === "OP", "Token ketiga harus OP");
  assert(tokens[3].type === "NUMBER", "Token keempat harus NUMBER");
});

test("Tokenisasi keyword yen/yen_ora", () => {
  const { tokens } = new Lexer("yen (x) {} yen_ora {}").tokenize();
  const types = tokens.map((t) => t.type);
  assert(types.includes("IF"), "Harus ada IF");
  assert(types.includes("ELSE"), "Harus ada ELSE");
});

test("Tokenisasi string", () => {
  const { tokens } = new Lexer('"Sugeng rawuh!"').tokenize();
  assert(tokens[0].type === "STRING", "Harus STRING");
  assert(tokens[0].value === '"Sugeng rawuh!"', "Nilai harus benar");
});

test("Tokenisasi boolean bener/salah", () => {
  const { tokens } = new Lexer("bener salah").tokenize();
  assert(tokens[0].type === "BOOL_TRUE", "bener harus BOOL_TRUE");
  assert(tokens[1].type === "BOOL_FALSE", "salah harus BOOL_FALSE");
});

test("Tokenisasi operator logika lan/utawa/ora", () => {
  const { tokens } = new Lexer("bener lan ora salah utawa bener").tokenize();
  const types = tokens.map((t) => t.type);
  assert(types.includes("AND"), "Harus ada AND");
  assert(types.includes("NOT"), "Harus ada NOT");
  assert(types.includes("OR"), "Harus ada OR");
});

test("Tokenisasi larik array", () => {
  const { tokens } = new Lexer("larik[1, 2, 3]").tokenize();
  assert(tokens[0].type === "ARRAY", "Harus ARRAY");
});

test("Lewati komentar baris", () => {
  const { tokens } = new Lexer("// iki komentar\nisi x = 1").tokenize();
  assert(tokens[0].type === "VAR", "Komentar harus dilewati");
});

test("Lewati komentar blok", () => {
  const { tokens } = new Lexer("/* blok */ isi y = 2").tokenize();
  assert(tokens[0].type === "VAR", "Komentar blok harus dilewati");
});

console.log("\n-- 2. Parser --");

test("Parse deklarasi variabel", () => {
  const r = compileCode("isi x = 42");
  assert(r.ast.body[0].type === "VarDecl", "Harus VarDecl");
  assert(r.ast.body[0].name === "x", "Nama harus x");
  assert(r.ast.body[0].init.value === 42, "Nilai harus 42");
});

test("Parse fungsi", () => {
  const r = compileCode("fungsi tambah(a, b) { bali a + b }");
  assert(r.ast.body[0].type === "FuncDecl", "Harus FuncDecl");
  assert(r.ast.body[0].name === "tambah", "Nama harus tambah");
  assert(r.ast.body[0].params.length === 2, "Harus 2 parameter");
});

test("Parse if/else", () => {
  const r = compileCode(
    'yen (x > 0) { nulis("positif") } yen_ora { nulis("negatif") }',
  );
  assert(r.ast.body[0].type === "If", "Harus If");
  assert(r.ast.body[0].alternate !== null, "Harus ada else");
});

test("Parse while loop", () => {
  const r = compileCode("nalika (i < 10) { i = i + 1 }");
  assert(r.ast.body[0].type === "While", "Harus While");
});

test("Parse array literal", () => {
  const r = compileCode("isi arr = larik[1, 2, 3]");
  assert(r.ast.body[0].init.type === "ArrayLit", "Harus ArrayLit");
  assert(r.ast.body[0].init.elements.length === 3, "Harus 3 elemen");
});

test("Parse nested function call", () => {
  const r = compileCode("nulis(tambah(1, 2))");
  assert(r.parseErrors.length === 0, "Tidak ada error parsing");
});

test("Parse operator ora", () => {
  const r = compileCode("nulis(ora x)");
  assert(r.parseErrors.length === 0, "Tidak ada error parsing");
  assert(r.js.includes("!(x)"), "Harus menghasilkan operator NOT JavaScript");
});

console.log("\n-- 3. AST --");

test("ASTPrinter menghasilkan string", () => {
  const r = compileCode("isi x = 5");
  const printed = ASTPrinter.print(r.ast);
  assert(typeof printed === "string", "Harus string");
  assert(printed.includes("VarDecl"), "Harus ada VarDecl");
});

test("AST stats menghitung node", () => {
  const r = compileCode("isi x = 5\nisi y = 10");
  const stats = ASTPrinter.stats(r.ast);
  assert(stats.VarDecl === 2, "Harus 2 VarDecl");
});

test("AST depth minimal 2", () => {
  const r = compileCode("isi x = 5");
  const d = ASTPrinter.depth(r.ast);
  assert(d >= 2, "Kedalaman minimal 2");
});

console.log("\n-- 4. Semantic Analysis --");

test("Deteksi variabel undeclared", () => {
  const r = compileCode("nulis(xTidakAda)");
  assert(
    r.semWarnings.some((w) => w.includes("xTidakAda")),
    "Harus ada warning undeclared",
  );
});

test("Tidak ada error untuk kode valid", () => {
  const sem = new SemanticAnalyzer();
  const { tokens } = new Lexer("isi x = 10\nnulis(x)").tokenize();
  const ast = new Parser(tokens).parse();
  sem.analyze(ast);
  assert(sem.errors.length === 0, "Tidak boleh ada error");
});

test("Deteksi mandheg di luar loop", () => {
  const { tokens } = new Lexer("mandheg").tokenize();
  const ast = new Parser(tokens).parse();
  const sem = new SemanticAnalyzer();
  sem.analyze(ast);
  assert(sem.errors.length > 0, "Harus ada error break di luar loop");
});

console.log("\n-- 5. Optimizer --");

test("Constant folding angka", () => {
  const { tokens } = new Lexer("isi x = 2 + 3").tokenize();
  const ast = new Parser(tokens).parse();
  const opt = new Optimizer();
  const optimized = opt.optimize(JSON.parse(JSON.stringify(ast)));
  assert(opt.getStats().constantsFolded > 0, "Harus ada constant folding");
  assert(optimized.body[0].init.value === 5, "Harus jadi 5");
});

test("Identity elimination x * 1", () => {
  const { tokens } = new Lexer("isi y = x * 1").tokenize();
  const ast = new Parser(tokens).parse();
  const opt = new Optimizer();
  opt.optimize(JSON.parse(JSON.stringify(ast)));
  assert(opt.getStats().identitiesRemoved > 0, "Harus ada identity removal");
});

test("Dead code elimination if(salah)", () => {
  const { tokens } = new Lexer('yen (salah) { nulis("ora ketemu") }').tokenize();
  const ast = new Parser(tokens).parse();
  const opt = new Optimizer();
  opt.optimize(JSON.parse(JSON.stringify(ast)));
  assert(opt.getStats().deadCodeRemoved > 0, "Harus ada dead code removal");
});

console.log("\n-- 6. Code Generator --");

test("Generate let dari isi", () => {
  const r = compileCode("isi x = 10");
  assert(r.js.includes("let x = 10"), 'Harus ada "let x = 10"');
});

test("Generate function dari fungsi", () => {
  const r = compileCode('fungsi salam(nama) { nulis("Halo " + nama) }');
  assert(r.js.includes("function salam(nama)"), 'Harus ada "function salam"');
});

test("Generate console.log dari nulis", () => {
  const r = compileCode('nulis("Sugeng rawuh!")');
  assert(r.js.includes("console.log"), "Harus ada console.log");
});

test("Generate if/else", () => {
  const r = compileCode('yen (x > 0) { nulis("ok") } yen_ora { nulis("no") }');
  assert(r.js.includes("if ("), "Harus ada if");
  assert(r.js.includes("} else {"), "Harus ada else");
});

test("Generate while dari nalika", () => {
  const r = compileCode("nalika (i < 5) { i = i + 1 }");
  assert(r.js.includes("while ("), "Harus ada while");
});

test("Generate array literal", () => {
  const r = compileCode("isi arr = larik[1, 2, 3]");
  assert(r.js.includes("[1, 2, 3]"), "Harus ada array literal");
});

console.log("\n====================================");
console.log(
  `  Hasil: ${String(passed).padStart(2)} lulus, ${String(failed).padStart(2)} gagal`,
);
console.log("====================================\n");

if (failed > 0) process.exit(1);
