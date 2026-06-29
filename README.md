# Compiler Basa Jawa -> JavaScript

Project UAS ini adalah compiler mini yang mengubah source code ber-keyword
Basa Jawa menjadi JavaScript.

## Struktur Folder

```text
jawa-compiler/
|-- src/
|   |-- index.js              # Entry point CLI utama
|   |-- lexer/lexer.js        # Tokenizer
|   |-- parser/parser.js      # Recursive Descent Parser
|   |-- ast/ast.js            # AST Printer dan statistik
|   |-- semantic/semantic.js  # Semantic Analyzer
|   |-- optimizer/optimizer.js# Code Optimizer
|   `-- codegen/codegen.js    # Code Generator ke JS
|
|-- examples/
|   |-- 01_hello.jawa
|   |-- 02_factorial.jawa
|   |-- 03_array_sort.jawa
|   `-- 04_program_lengkap.jawa
|
|-- tests/test.js             # Test suite otomatis
|-- docs/grammar.md           # Desain bahasa / BNF
`-- README.md
```

## Cara Instalasi

Node.js versi 14+ diperlukan. Compiler ini tidak membutuhkan dependency
eksternal.

```bash
npm install
```

## Cara Pakai CLI

Compile file `.jawa`:

```bash
node src/index.js examples/01_hello.jawa
```

Lihat token hasil Lexer:

```bash
node src/index.js examples/02_factorial.jawa --tokens
```

Lihat AST:

```bash
node src/index.js examples/03_array_sort.jawa --ast
```

Lihat laporan semantic:

```bash
node src/index.js examples/04_program_lengkap.jawa --semantic
```

Tampilkan semua tahapan:

```bash
node src/index.js examples/04_program_lengkap.jawa --all
```

Simpan output JavaScript:

```bash
node src/index.js examples/02_factorial.jawa --out output.js
node output.js
```

## Sintaks Basa Jawa

Variabel:

```jawa
isi x = 10
isi jeneng = "Budi"
isi aktif = bener
```

Percabangan:

```jawa
yen (x > 5) {
  nulis("gedhe")
} yen_ora {
  nulis("cilik")
}
```

Loop:

```jawa
nalika (i < 10) {
  nulis(i)
  i = i + 1
}

kanggo (isi i = 0; i < 5; i = i + 1) {
  nulis(i)
}
```

Fungsi:

```jawa
fungsi tambah(a, b) {
  bali a + b
}
isi hasil = tambah(3, 7)
nulis(hasil)
```

Array:

```jawa
isi angka = larik[10, 20, 30, 40]
nulis(angka[0])
angka[1] = 99
```

Boolean dan operator logika:

```jawa
isi p = bener
isi q = salah
yen (p lan ora q) {
  nulis("Kondisi bener!")
}
yen (p utawa q) {
  nulis("Salah siji bener")
}
```

## Menjalankan Test

```bash
node tests/test.js
```

## Pembagian Komponen

| Komponen              | File                         | Bobot |
| --------------------- | ---------------------------- | ----- |
| Desain Bahasa/Grammar | `docs/grammar.md`            | 10%   |
| Lexer                 | `src/lexer/lexer.js`         | 15%   |
| Parser                | `src/parser/parser.js`       | 15%   |
| AST                   | `src/ast/ast.js`             | 10%   |
| Semantic Analyzer     | `src/semantic/semantic.js`   | 10%   |
| Code Optimization     | `src/optimizer/optimizer.js` | 10%   |
| Code Generation       | `src/codegen/codegen.js`     | 10%   |
| Dokumentasi Video     | YouTube                      | 20%   |
| Total                 |                              | 100%  |

## Keyword Lengkap

| Basa Jawa | JavaScript  |
| --------- | ----------- |
| isi       | let         |
| fungsi    | function    |
| bali      | return      |
| yen       | if          |
| yen_ora   | else        |
| nalika    | while       |
| kanggo    | for         |
| nulis     | console.log |
| bener     | true        |
| salah     | false       |
| larik     | array []    |
| lan       | &&          |
| utawa     | \|\|        |
| ora       | !           |
| mandheg   | break       |
| terusake  | continue    |

## Ringkasan

Compiler ini membaca file `.jawa`, memecahnya menjadi token, membangun AST,
memeriksa semantik, mengoptimasi AST, lalu menghasilkan JavaScript yang bisa
dijalankan dengan Node.js.
