# Desain Bahasa Basa Jawa - Grammar (BNF/CFG)

## Deskripsi

Compiler Basa Jawa adalah bahasa pemrograman mini yang menggunakan keyword dari
Basa Jawa. Project ini dirancang untuk pendidikan dan demonstrasi konsep
kompiler: lexical analysis, parsing, AST, analisis semantik, optimasi, dan code
generation ke JavaScript.

## Keyword dan Terjemahan

| Basa Jawa | JavaScript  | Keterangan                |
| --------- | ----------- | ------------------------- |
| isi       | let/var     | Deklarasi variabel        |
| yen       | if          | Percabangan               |
| yen_ora   | else        | Alternatif percabangan    |
| nalika    | while       | Perulangan kondisional    |
| kanggo    | for         | Perulangan terstruktur    |
| fungsi    | function    | Deklarasi fungsi          |
| bali      | return      | Nilai kembalian           |
| nulis     | console.log | Output/cetak              |
| bener     | true        | Nilai boolean benar       |
| salah     | false       | Nilai boolean salah       |
| larik     | array/[]    | Tipe data larik           |
| lan       | &&          | Operator logika AND       |
| utawa     | \|\|        | Operator logika OR        |
| ora       | !           | Operator logika NOT       |
| mandheg   | break       | Keluar dari loop          |
| terusake  | continue    | Lanjut iterasi berikutnya |

## Grammar Formal (BNF)

```bnf
Program      ::= Statement*

Statement    ::= FuncDecl
             | VarDecl
             | IfStmt
             | WhileStmt
             | ForStmt
             | ReturnStmt
             | PrintStmt
             | BreakStmt
             | ContinueStmt
             | Block
             | ExprStmt

FuncDecl     ::= "fungsi" IDENT "(" ParamList? ")" Block
ParamList    ::= IDENT ("," IDENT)*

VarDecl      ::= "isi" IDENT ("=" Expr)?

IfStmt       ::= "yen" "(" Expr ")" Block
               ("yen_ora" (IfStmt | Block))?

WhileStmt    ::= "nalika" "(" Expr ")" Block

ForStmt      ::= "kanggo" "(" ForInit? ";" Expr? ";" Expr? ")" Block
ForInit      ::= VarDecl | Expr

ReturnStmt   ::= "bali" Expr?

PrintStmt    ::= "nulis" "(" ArgList? ")"

BreakStmt    ::= "mandheg"
ContinueStmt ::= "terusake"

Block        ::= "{" Statement* "}"

ExprStmt     ::= Expr ";"?

ArgList      ::= Expr ("," Expr)*

Expr         ::= Assign
Assign       ::= Or (("=" | "+=" | "-=" | "*=" | "/=") Assign)?
Or           ::= And (("||" | "utawa") And)*
And          ::= Equality (("&&" | "lan") Equality)*
Equality     ::= Relational (("==" | "!=") Relational)*
Relational   ::= Additive (("<" | ">" | "<=" | ">=") Additive)*
Additive     ::= Mult (("+" | "-") Mult)*
Mult         ::= Unary (("*" | "/" | "%") Unary)*
Unary        ::= ("-" | "!" | "ora") Unary
             | Postfix
Postfix      ::= Call ("++" | "--")?
Call         ::= Primary (CallSuffix)*
CallSuffix   ::= "(" ArgList? ")"
             | "[" Expr "]"
             | "." IDENT

Primary      ::= NUMBER
             | STRING
             | "bener"
             | "salah"
             | "null"
             | "larik" "[" ArgList? "]"
             | IDENT
             | "(" Expr ")"

IDENT        ::= [a-zA-Z_][a-zA-Z0-9_]*
NUMBER       ::= [0-9]+ ("." [0-9]+)?
STRING       ::= '"' [^"]* '"' | "'" [^']* "'"
```

## Contoh Program

```jawa
// Variabel
isi x = 10
isi jeneng = "Budi"
isi arr = larik[1, 2, 3, 4, 5]

// Percabangan
yen (x > 5) {
  nulis("gedhe")
} yen_ora {
  nulis("cilik")
}

// Loop
nalika (x > 0) {
  nulis(x)
  x = x - 1
}

// Fungsi
fungsi tambah(a, b) {
  bali a + b
}
nulis(tambah(3, 4))
```

## Pipeline Kompiler

```text
Source Code (.jawa)
      |
      v
  [1] LEXER      -> Token List
      |
      v
  [2] PARSER     -> AST (Abstract Syntax Tree)
      |
      v
  [3] SEMANTIC   -> Validated AST + Symbol Table
      |
      v
  [4] OPTIMIZER  -> Optimized AST
      |
      v
  [5] CODE GEN   -> JavaScript (.js)
```
