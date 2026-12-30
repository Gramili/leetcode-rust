// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_CATALOG = {
 "rows": [
  {
   "number": 1,
   "title": "Two Sum",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/two-sum/",
   "page": "problems/leetcode_0001_two_sum/index.html",
   "date": "2026-12-12",
   "card": "uparivanje-po-kljucu",
   "summary": "Nađi indekse dva elementa čiji je zbir target.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "if let",
    "match guards",
    "Ordering",
    "sort_unstable_by_key",
    "with_capacity"
   ],
   "best": "HashMap, jedan prolaz",
   "chosen": [
    "Complement lookup"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Sortiranje + dva pokazivača",
    "HashMap, dva prolaza",
    "HashMap, jedan prolaz"
   ],
   "lang": "rust"
  },
  {
   "number": 2,
   "title": "Add Two Numbers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/add-two-numbers/",
   "page": "problems/leetcode_0002_add_two_numbers/index.html",
   "date": "2026-12-12",
   "card": "samo vežba: velike brojeve sabira gotova biblioteka, a ne lista cifara",
   "summary": "Saberi dva broja zapisana kao povezane liste cifara.",
   "topics": [
    "Linked list",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "Carry propagation",
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "get_or_insert_with",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "take",
    "while let"
   ],
   "best": "Izmena u mestu",
   "chosen": [
    "Carry propagation",
    "In-place modification"
   ],
   "time": "O(max(m, n))",
   "space": "O(1)",
   "solutions": [
    "Preko nizova",
    "Rekurzija",
    "Nova lista u petlji",
    "Izmena u mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 3,
   "title": "Longest Substring Without Repeating Characters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
   "page": "problems/leetcode_0003_longest_substring/index.html",
   "date": "2026-12-13",
   "card": "najduzi-deo",
   "summary": "Nađi dužinu najduže podniske bez ponovljenih znakova.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "HashMap",
    "HashSet"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "if let"
   ],
   "best": "Klizni prozor, tabela",
   "chosen": [
    "Direct addressing",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(k)",
   "solutions": [
    "Gruba sila",
    "Klizni prozor, skup",
    "Klizni prozor, mapa",
    "Klizni prozor, tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 4,
   "title": "Median of Two Sorted Arrays",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/median-of-two-sorted-arrays/",
   "page": "problems/leetcode_0004_median/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: za medijanu je u praksi dovoljan select_nth_unstable ili spajanje",
   "summary": "Nađi medijanu svih brojeva iz dva sortirana niza.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Quickselect",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "i32::MIN and i32::MAX",
    "Lifetimes",
    "mem::swap",
    "Slice"
   ],
   "best": "Binarna pretraga podele",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log min(m, n))",
   "space": "O(1)",
   "solutions": [
    "Spoji i sortiraj",
    "Dva pokazivača",
    "Odbacivanje do k-tog",
    "Binarna pretraga podele"
   ],
   "lang": "rust"
  },
  {
   "number": 5,
   "title": "Longest Palindromic Substring",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-palindromic-substring/",
   "page": "problems/leetcode_0005_longest_palindrome/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: palindromi se u stvarnim podacima gotovo ne traže",
   "summary": "Nađi najduži deo teksta koji se isto čita sa obe strane.",
   "topics": [
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Expand around center",
    "Manacher's algorithm"
   ],
   "structures": [
    "Matrix",
    "String"
   ],
   "rust": [
    "as_bytes",
    "enumerate"
   ],
   "best": "Manacherov algoritam",
   "chosen": [
    "Manacher's algorithm"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Tabela",
    "Širenje iz centra",
    "Manacherov algoritam"
   ],
   "lang": "rust"
  },
  {
   "number": 6,
   "title": "Zigzag Conversion",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/zigzag-conversion/",
   "page": "problems/leetcode_0006_zigzag/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: ovakav raspored slova nema primenu",
   "summary": "Upiši tekst cik-cak u redove, pa ga pročitaj red po red.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Cycle and stride",
    "Simulation"
   ],
   "structures": [
    "Matrix",
    "String"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "step_by",
    "with_capacity"
   ],
   "best": "Računanje indeksa",
   "chosen": [
    "Cycle and stride"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Matrica",
    "Tekst po redu",
    "Računanje indeksa"
   ],
   "lang": "rust"
  },
  {
   "number": 7,
   "title": "Reverse Integer",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reverse-integer/",
   "page": "problems/leetcode_0007_reverse_integer/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: praktičan je samo račun sa proverom, a njega daje checked_mul",
   "summary": "Obrni cifre celog broja, a vrati 0 ako rezultat ne staje u 32 bita.",
   "topics": [
    "Math"
   ],
   "techniques": [
    "Digit by digit"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "checked_mul",
    "match guards",
    "parse",
    "rev"
   ],
   "best": "Provera u svakom koraku",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Preko teksta",
    "Širi tip, i64",
    "Provera u svakom koraku"
   ],
   "lang": "rust"
  },
  {
   "number": 8,
   "title": "String to Integer (atoi)",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/string-to-integer-atoi/",
   "page": "problems/leetcode_0008_atoi/index.html",
   "date": "2026-12-13",
   "card": "čeka: Čitanje brojeva iz nepouzdanog teksta",
   "summary": "Pročitaj ceo broj sa početka teksta i zadrži ga u opsegu i32.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Digit by digit",
    "Finite automaton"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "as_bytes",
    "enum",
    "parse",
    "saturating_mul",
    "while let"
   ],
   "best": "Jedan prolaz",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Isečak i parse",
    "Konačni automat",
    "Jedan prolaz"
   ],
   "lang": "rust"
  },
  {
   "number": 9,
   "title": "Palindrome Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/palindrome-number/",
   "page": "problems/leetcode_0009_palindrome_number/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: provera je jedan red nad tekstom broja",
   "summary": "Proveri da li se broj isto čita sleva nadesno i zdesna nalevo.",
   "topics": [
    "Math",
    "Palindrome"
   ],
   "techniques": [
    "Digit by digit",
    "Two pointers"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "as_bytes"
   ],
   "best": "Obrni samo polovinu",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Preko teksta",
    "Obrni ceo broj",
    "Obrni samo polovinu"
   ],
   "lang": "rust"
  },
  {
   "number": 10,
   "title": "Regular Expression Matching",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/regular-expression-matching/",
   "page": "problems/leetcode_0010_regular_expression/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: za regularne izraze se koristi gotova biblioteka",
   "summary": "Da li obrazac sa tačkom i zvezdicom opisuje ceo tekst?",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Dynamic programming",
    "Finite automaton",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "if let",
    "mem::swap",
    "Slice patterns"
   ],
   "best": "Automat",
   "chosen": [
    "Finite automaton"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija",
    "Rekurzija sa pamćenjem",
    "Cela tabela",
    "Tabela u jednom redu",
    "Automat"
   ],
   "lang": "rust"
  },
  {
   "number": 11,
   "title": "Container With Most Water",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/container-with-most-water/",
   "page": "problems/leetcode_0011_container_with_most_water/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: oblik zadatka se ne sreće van vežbanja",
   "summary": "Izaberi dve linije između kojih staje najviše vode.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Greedy",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Reverse",
    "sort_unstable_by_key"
   ],
   "best": "Dva pokazivača",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Od najviše linije",
    "Dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 12,
   "title": "Integer to Roman",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/integer-to-roman/",
   "page": "problems/leetcode_0012_integer_to_roman/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: rimski brojevi su uzak slučaj, rešava ga mala tabela",
   "summary": "Napiši ceo broj od 1 do 3999 rimskim brojevima.",
   "topics": [
    "Math",
    "Roman numerals",
    "Strings"
   ],
   "techniques": [
    "Digit by digit",
    "Direct addressing",
    "Greedy"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "const",
    "match"
   ],
   "best": "Gotova tabela",
   "chosen": [
    "Digit by digit",
    "Direct addressing"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Pohlepno",
    "Pravilo po cifri",
    "Gotova tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 13,
   "title": "Roman to Integer",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/roman-to-integer/",
   "page": "problems/leetcode_0013_roman_to_integer/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: rimski brojevi su uzak slučaj, rešava ga mala tabela",
   "summary": "Pročitaj rimski broj i vrati njegovu vrednost.",
   "topics": [
    "Math",
    "Roman numerals",
    "Strings"
   ],
   "techniques": [
    "Direct addressing",
    "Greedy"
   ],
   "structures": [
    "Array",
    "HashMap",
    "String"
   ],
   "rust": [
    "as_bytes",
    "const",
    "rev",
    "strip_prefix",
    "while let"
   ],
   "best": "Zdesna nalevo",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skidanje sa početka",
    "Heš mapa",
    "Zdesna nalevo"
   ],
   "lang": "rust"
  },
  {
   "number": 14,
   "title": "Longest Common Prefix",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/longest-common-prefix/",
   "page": "problems/leetcode_0014_longest_common_prefix/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: običan prolaz kroz slova, izbor metode ne pravi razliku",
   "summary": "Nađi najduži početak koji imaju sve reči.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Binary search"
   ],
   "structures": [
    "String",
    "Trie"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "enumerate",
    "take_while",
    "zip"
   ],
   "best": "Dve krajnje reči",
   "chosen": [],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Reč po reč",
    "Kolona po kolona",
    "Binarna pretraga dužine",
    "Trie",
    "Dve krajnje reči"
   ],
   "lang": "rust"
  },
  {
   "number": 15,
   "title": "3Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/3sum/",
   "page": "problems/leetcode_0015_three_sum/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: trojke sa tačnim zbirom se retko traže; parove pokriva uparivanje",
   "summary": "Nađi sve različite trojke brojeva čiji je zbir nula.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Skipping duplicates",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "Ordering",
    "Slice"
   ],
   "best": "Sortiranje i dva pokazivača",
   "chosen": [
    "Skipping duplicates",
    "Sorting",
    "Two pointers"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Heš skup",
    "Sortiranje i dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 16,
   "title": "3Sum Closest",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/3sum-closest/",
   "page": "problems/leetcode_0016_three_sum_closest/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: trojke sa najbližim zbirom se retko traže",
   "summary": "Nađi zbir tri broja koji je najbliži zadatom cilju.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "Ordering",
    "partition_point",
    "Slice"
   ],
   "best": "Sortiranje i dva pokazivača",
   "chosen": [
    "Sorting",
    "Two pointers"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Binarna pretraga trećeg",
    "Sortiranje i dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 17,
   "title": "Letter Combinations of a Phone Number",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
   "page": "problems/leetcode_0017_letter_combinations/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Nabroj sve reči koje mogu da se otkucaju datim ciframa.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Direct addressing",
    "Recursion"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "flat_map",
    "push and pop",
    "Slice patterns",
    "with_capacity"
   ],
   "best": "Vraćanje unazad",
   "chosen": [
    "Backtracking"
   ],
   "time": "O(n · 4ⁿ)",
   "space": "O(n)",
   "solutions": [
    "Red po red",
    "Brojanje",
    "Vraćanje unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 18,
   "title": "4Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/4sum/",
   "page": "problems/leetcode_0018_four_sum/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: četvorke sa tačnim zbirom se retko traže",
   "summary": "Nađi sve različite četvorke brojeva čiji je zbir target.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Skipping duplicates",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "i64::from",
    "if let",
    "Ordering",
    "Slice"
   ],
   "best": "Dva pokazivača sa odsecanjem",
   "chosen": [
    "Skipping duplicates",
    "Sorting",
    "Two pointers"
   ],
   "time": "O(n³)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Zbirovi parova",
    "Dva pokazivača sa odsecanjem"
   ],
   "lang": "rust"
  },
  {
   "number": 19,
   "title": "Remove Nth Node From End of List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
   "page": "problems/leetcode_0019_remove_nth/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste se u Rustu retko prave ručno",
   "summary": "Ukloni n-ti čvor povezane liste, brojano od kraja.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "In-place modification",
    "Recursion",
    "Slow and fast pointers"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "let else",
    "&mut Option",
    "Option<Box<T>>",
    "take",
    "while let"
   ],
   "best": "Dva prolaza",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Čvorovi u nizu",
    "Rekurzija",
    "Spori i brzi pokazivač",
    "Dva prolaza"
   ],
   "lang": "rust"
  },
  {
   "number": 20,
   "title": "Valid Parentheses",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-parentheses/",
   "page": "problems/leetcode_0020_valid_parentheses/index.html",
   "date": "2026-12-13",
   "card": "ugnjezdjenost",
   "summary": "Proveri da li se sve zagrade zatvaraju ispravnim redom.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "In-place modification",
    "Recursion",
    "Simulation"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "? operator",
    "Slice",
    "while let"
   ],
   "best": "Stek u samom ulazu",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Brisanje parova",
    "Rekurzija",
    "Stek",
    "Stek u samom ulazu"
   ],
   "lang": "rust"
  },
  {
   "number": 21,
   "title": "Merge Two Sorted Lists",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/merge-two-sorted-lists/",
   "page": "problems/leetcode_0021_merge_two_lists/index.html",
   "date": "2026-12-13",
   "card": "spajanje-uredjenih",
   "summary": "Spoji dve sortirane povezane liste u jednu sortiranu.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "In-place modification",
    "Merging sorted arrays",
    "Recursion",
    "Sorting"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "match",
    "mem::swap",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "take",
    "while let"
   ],
   "best": "Zamena ostataka",
   "chosen": [
    "In-place modification",
    "Merging sorted arrays"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje čvorova",
    "Rekurzija",
    "Čvor po čvor",
    "Zamena ostataka"
   ],
   "lang": "rust"
  },
  {
   "number": 22,
   "title": "Generate Parentheses",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/generate-parentheses/",
   "page": "problems/leetcode_0022_generate_parentheses/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: nabrajanje ispravnih zagrada nema primenu",
   "summary": "Napiši sve ispravne rasporede od n parova zagrada.",
   "topics": [
    "Catalan numbers",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Dynamic programming",
    "Recursion"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "push and pop",
    "Slice",
    "with_capacity"
   ],
   "best": "Vraćanje unazad",
   "chosen": [
    "Backtracking"
   ],
   "time": "O(n · Cₙ)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Rastavljanje po prvom paru",
    "Sledeći po redu",
    "Vraćanje unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 23,
   "title": "Merge k Sorted Lists",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/merge-k-sorted-lists/",
   "page": "problems/leetcode_0023_merge_k_lists/index.html",
   "date": "2026-12-13",
   "card": "spajanje-uredjenih",
   "summary": "Spoji k sortiranih povezanih lista u jednu sortiranu.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Appending to a list tail",
    "Divide and conquer",
    "In-place modification",
    "Merging sorted arrays",
    "Sorting"
   ],
   "structures": [
    "BinaryHeap",
    "Linked list",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "if let",
    "mem::swap",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "Reverse",
    "step_by",
    "take",
    "while let",
    "with_capacity"
   ],
   "best": "Spajanje u parovima",
   "chosen": [
    "Divide and conquer",
    "Merging sorted arrays"
   ],
   "time": "O(n log k)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje čvorova",
    "Jedna po jedna",
    "Hip sa počecima",
    "Spajanje u parovima"
   ],
   "lang": "rust"
  },
  {
   "number": 24,
   "title": "Swap Nodes in Pairs",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/swap-nodes-in-pairs/",
   "page": "problems/leetcode_0024_swap_pairs/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste se u Rustu retko prave ručno",
   "summary": "Zameni mesta svaka dva susedna čvora povezane liste.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "chunks",
    "let else",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Option::insert",
    "take",
    "while let"
   ],
   "best": "Izmena u mestu",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Čvorovi u nizu",
    "Rekurzija",
    "Izmena u mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 25,
   "title": "Reverse Nodes in k-Group",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/reverse-nodes-in-k-group/",
   "page": "problems/leetcode_0025_reverse_k_group/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste se u Rustu retko prave ručno",
   "summary": "Obrni svaku grupu od k uzastopnih čvorova povezane liste.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "In-place modification",
    "Recursion",
    "Reversing a linked list"
   ],
   "structures": [
    "Linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "chunks",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "push and pop",
    "take",
    "while let",
    "with_capacity"
   ],
   "best": "Izmena u mestu",
   "chosen": [
    "In-place modification",
    "Reversing a linked list"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Čvorovi u nizu",
    "Rekurzija",
    "Stek",
    "Izmena u mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 26,
   "title": "Remove Duplicates from Sorted Array",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
   "page": "problems/leetcode_0026_remove_duplicates/index.html",
   "date": "2026-12-13",
   "card": "bez-duplikata",
   "summary": "U sortiranom nizu ostavi svaku vrednost samo jednom.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Doubling",
    "In-place modification",
    "Read and write pointers",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "dedup",
    "partition_point",
    "zip"
   ],
   "best": "Čitanje i pisanje",
   "chosen": [
    "Read and write pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Izbacivanje",
    "Uređen skup",
    "Skokovi do kraja grupe",
    "Čitanje i pisanje"
   ],
   "lang": "rust"
  },
  {
   "number": 27,
   "title": "Remove Element",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/remove-element/",
   "page": "problems/leetcode_0027_remove_element/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: to je ugrađeni retain",
   "summary": "Ukloni iz niza svako pojavljivanje datog broja, u istom nizu.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "In-place modification",
    "Read and write pointers",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "retain",
    "Slice",
    "swap_remove"
   ],
   "best": "Čitanje i pisanje",
   "chosen": [
    "Read and write pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Izbacivanje",
    "Nov niz",
    "Zamena sa poslednjim",
    "Čitanje i pisanje"
   ],
   "lang": "rust"
  },
  {
   "number": 28,
   "title": "Find the Index of the First Occurrence in a String",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/",
   "page": "problems/leetcode_0028_first_occurrence/index.html",
   "date": "2026-12-13",
   "card": "tekst-u-tekstu",
   "summary": "Nađi gde se data reč prvi put pojavljuje u tekstu.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Knuth-Morris-Pratt",
    "Rolling hash"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "str::find",
    "while let",
    "windows"
   ],
   "best": "Ugrađeno find",
   "chosen": [],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Kotrljajući heš",
    "Horspul",
    "Knut-Moris-Prat",
    "Ugrađeno find"
   ],
   "lang": "rust"
  },
  {
   "number": 29,
   "title": "Divide Two Integers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/divide-two-integers/",
   "page": "problems/leetcode_0029_divide_integers/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: deljenje radi procesor",
   "summary": "Podeli dva cela broja bez množenja, deljenja i ostatka.",
   "topics": [
    "Bit manipulation",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Digit by digit",
    "Doubling",
    "Recursion"
   ],
   "structures": [
    "Stack"
   ],
   "rust": [
    "Bit shifts",
    "i32::MIN and i32::MAX",
    "rev",
    "unsigned_abs"
   ],
   "best": "Bit po bit",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Ponovljeno oduzimanje",
    "Udvostručavanje",
    "Rekurzija",
    "Bit po bit"
   ],
   "lang": "rust"
  },
  {
   "number": 30,
   "title": "Substring with Concatenation of All Words",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/substring-with-concatenation-of-all-words/",
   "page": "problems/leetcode_0030_concatenation_substring/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: redosled reči po spisku se u praksi ne traži ovako",
   "summary": "Nađi delove teksta koji su nastali spajanjem svih datih reči.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Rolling hash",
    "Sliding window"
   ],
   "structures": [
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "chunks_exact",
    "entry",
    "let else",
    "step_by",
    "windows"
   ],
   "best": "Reči kao brojevi",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "time": "O(k · n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Zbir otisaka",
    "Klizni prozor",
    "Reči kao brojevi"
   ],
   "lang": "rust"
  },
  {
   "number": 31,
   "title": "Next Permutation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/next-permutation/",
   "page": "problems/leetcode_0031_next_permutation/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Preuredi niz u sledeći redosled istih brojeva.",
   "topics": [
    "Array",
    "Lexicographic order",
    "Permutations"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Counting",
    "Direct addressing",
    "In-place modification",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "rev",
    "rposition",
    "Slice",
    "swap and reverse",
    "windows"
   ],
   "best": "Obrtanje repa",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svi redosledi",
    "Mesto po mesto",
    "Brojanje repa",
    "Obrtanje repa"
   ],
   "lang": "rust"
  },
  {
   "number": 32,
   "title": "Longest Valid Parentheses",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/longest-valid-parentheses/",
   "page": "problems/leetcode_0032_longest_valid_parentheses/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: proveru zagrada pokriva kartica, a najduži ispravan deo se ne traži",
   "summary": "Nađi dužinu najdužeg dela teksta sa ispravno zatvorenim zagradama.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Dynamic programming"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "let else",
    "match",
    "push and pop",
    "rev",
    "zip"
   ],
   "best": "Dva prolaza",
   "chosen": [
    "Counting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Kraj na svakom mestu",
    "Stek mesta",
    "Dva prolaza"
   ],
   "lang": "rust"
  },
  {
   "number": 33,
   "title": "Search in Rotated Sorted Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/search-in-rotated-sorted-array/",
   "page": "problems/leetcode_0033_search_rotated/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: kružni niz je VecDeque, a on već ima binary_search",
   "summary": "Nađi mesto broja u rastućem nizu čiji je početak prebačen na kraj.",
   "topics": [
    "Array",
    "Rotated array"
   ],
   "techniques": [
    "Binary search",
    "Brute force"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "binary_search",
    "match",
    "partition_point",
    "Slice"
   ],
   "best": "Dopunjen ključ",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Prekid pa pretraga",
    "Sortirana polovina",
    "Dopunjen ključ"
   ],
   "lang": "rust"
  },
  {
   "number": 34,
   "title": "Find First and Last Position of Element in Sorted Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
   "page": "problems/leetcode_0034_first_last_position/index.html",
   "date": "2026-12-13",
   "card": "opseg-u-uredjenom",
   "summary": "Nađi prvo i poslednje mesto broja u sortiranom nizu sa ponavljanjima.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Doubling"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "binary_search",
    "enumerate",
    "let else",
    "partition_point",
    "Slice"
   ],
   "best": "Skokovi",
   "chosen": [
    "Binary search",
    "Doubling"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Pogodi pa se širi",
    "Dve granice",
    "Skokovi"
   ],
   "lang": "rust"
  },
  {
   "number": 35,
   "title": "Search Insert Position",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/search-insert-position/",
   "page": "problems/leetcode_0035_search_insert/index.html",
   "date": "2026-12-13",
   "card": "opseg-u-uredjenom",
   "summary": "Nađi mesto broja u rastućem nizu, ili mesto na kom bi stajao.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Branchless search",
    "Brute force",
    "Interpolation search"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "match",
    "Ordering"
   ],
   "best": "Bez grananja",
   "chosen": [
    "Binary search",
    "Branchless search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Tri ishoda",
    "Procena mesta",
    "Bez grananja"
   ],
   "lang": "rust"
  },
  {
   "number": 36,
   "title": "Valid Sudoku",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/valid-sudoku/",
   "page": "problems/leetcode_0036_valid_sudoku/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: provera pravila jedne igre, obični skupovi",
   "summary": "Proveri da li se na sudoku tabli neka cifra ponavlja u redu, koloni ili kvadratu.",
   "topics": [
    "Array",
    "Bit manipulation",
    "Hash table"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Direct addressing"
   ],
   "structures": [
    "Array",
    "HashSet",
    "Matrix"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "enum",
    "enumerate"
   ],
   "best": "Bitmaske",
   "chosen": [
    "Bitmask"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Po definiciji",
    "Skup zapisa",
    "Tabele",
    "Bitmaske"
   ],
   "lang": "rust"
  },
  {
   "number": 37,
   "title": "Sudoku Solver",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/sudoku-solver/",
   "page": "problems/leetcode_0037_sudoku_solver/index.html",
   "date": "2026-12-13",
   "card": "čeka: Raspored uz ograničenja",
   "summary": "Popuni sudoku tablu tako da svaki red, kolona i kvadrat imaju sve cifre.",
   "topics": [
    "Bit manipulation",
    "Recursion"
   ],
   "techniques": [
    "Algorithm X",
    "Backtracking",
    "Bitmask",
    "Constraint propagation",
    "Minimum remaining values"
   ],
   "structures": [
    "Array",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "let else",
    "retain",
    "trailing_zeros and count_ones"
   ],
   "best": "Širenje ograničenja",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Constraint propagation",
    "Minimum remaining values"
   ],
   "time": "O(9ᵐ)",
   "space": "O(m²)",
   "solutions": [
    "Redom",
    "Najmanje mogućnosti prvo",
    "Tačno pokrivanje",
    "Širenje ograničenja"
   ],
   "lang": "rust"
  },
  {
   "number": 38,
   "title": "Count and Say",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/count-and-say/",
   "page": "problems/leetcode_0038_count_and_say/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: opis niza ciframa nema primenu",
   "summary": "Svaki član niza opisuje prethodni: koliko istih cifara zaredom, pa koja cifra.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Grouping consecutive runs",
    "Recursion",
    "Simulation",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "chunk_by",
    "let else",
    "mem::swap",
    "with_capacity"
   ],
   "best": "Dva niza",
   "chosen": [
    "Grouping consecutive runs"
   ],
   "time": "O(1,3ⁿ)",
   "space": "O(1,3ⁿ)",
   "solutions": [
    "Rekurzija",
    "Dva niza",
    "Lanac brojača"
   ],
   "lang": "rust"
  },
  {
   "number": 39,
   "title": "Combination Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/combination-sum/",
   "page": "problems/leetcode_0039_combination_sum/index.html",
   "date": "2026-12-13",
   "card": "izbor-do-zbira",
   "summary": "Sve kombinacije datih brojeva čiji je zbir jednak traženom, kad isti broj sme da se uzme više puta",
   "topics": [
    "Array",
    "Bit manipulation",
    "Combinations"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Doubling",
    "Dynamic programming",
    "Knapsack",
    "Pruning",
    "Recursion"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "enumerate",
    "push and pop",
    "rev",
    "Slice"
   ],
   "best": "Dostižni zbirovi",
   "chosen": [
    "Backtracking",
    "Knapsack",
    "Pruning"
   ],
   "time": "O(n · h · K)",
   "space": "O(n + h)",
   "solutions": [
    "Gruba sila",
    "Tabela po zbiru",
    "Vraćanje unazad",
    "Dostižni zbirovi"
   ],
   "lang": "rust"
  },
  {
   "number": 40,
   "title": "Combination Sum II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/combination-sum-ii/",
   "page": "problems/leetcode_0040_combination_sum_2/index.html",
   "date": "2026-12-13",
   "card": "izbor-do-zbira",
   "summary": "Sve različite kombinacije sa traženim zbirom, kad se svaki broj iz niza troši najviše jednom, a vrednosti mogu da se ponavljaju",
   "topics": [
    "Array",
    "Bit manipulation",
    "Combinations"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Dynamic programming",
    "Knapsack",
    "Pruning",
    "Recursion",
    "Skipping duplicates",
    "Sorting"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "chunk_by",
    "clone",
    "enumerate",
    "push and pop",
    "rev",
    "Slice"
   ],
   "best": "Dostižni zbirovi",
   "chosen": [
    "Backtracking",
    "Knapsack",
    "Pruning",
    "Skipping duplicates"
   ],
   "time": "O(n · h · K)",
   "space": "O(n + h)",
   "solutions": [
    "Gruba sila",
    "Tabela po zbiru",
    "Vraćanje unazad",
    "Dostižni zbirovi"
   ],
   "lang": "rust"
  },
  {
   "number": 41,
   "title": "First Missing Positive",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/first-missing-positive/",
   "page": "problems/leetcode_0041_first_missing_positive/index.html",
   "date": "2026-12-13",
   "card": "slobodan-broj",
   "summary": "Nađi najmanji pozitivan ceo broj kog u nizu nema, bez dodatne memorije.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Cyclic sort",
    "Direct addressing",
    "Sign as a marker",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "if let",
    "let else",
    "try_from",
    "unsigned_abs"
   ],
   "best": "Oznaka u znaku broja",
   "chosen": [
    "Sign as a marker"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Sortiranje",
    "Tabela viđenih",
    "Svaki na svoje mesto",
    "Oznaka u znaku broja"
   ],
   "lang": "rust"
  },
  {
   "number": 42,
   "title": "Trapping Rain Water",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/trapping-rain-water/",
   "page": "problems/leetcode_0042_trapping_rain_water/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: oblik zadatka se ne sreće van vežbanja",
   "summary": "Izračunaj koliko vode ostane između stubova posle kiše.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Monotonic stack",
    "Prefix maxima",
    "Two pointers"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "let else",
    "Lifetimes",
    "max_by_key",
    "push and pop",
    "rev",
    "scan",
    "Slice",
    "while let",
    "zip"
   ],
   "best": "Ka najvišem stubu",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Maksimumi unapred",
    "Monotoni stek",
    "Dva pokazivača",
    "Ka najvišem stubu"
   ],
   "lang": "rust"
  },
  {
   "number": 43,
   "title": "Multiply Strings",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/multiply-strings/",
   "page": "problems/leetcode_0043_multiply_strings/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: velike brojeve množi gotova biblioteka",
   "summary": "Pomnoži dva broja od do 200 cifara koji su zadati kao tekst.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Carry propagation",
    "Digit by digit",
    "Divide and conquer",
    "Karatsuba algorithm",
    "Long multiplication",
    "Simulation"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "char::from",
    "chunks",
    "const",
    "format!",
    "with_capacity",
    "zip"
   ],
   "best": "Blokovi od osam cifara",
   "chosen": [
    "Carry propagation",
    "Long multiplication"
   ],
   "time": "O(m · n)",
   "space": "O(m + n)",
   "solutions": [
    "Red po red",
    "Mesto i + j",
    "Karacubin algoritam",
    "Blokovi od osam cifara"
   ],
   "lang": "rust"
  },
  {
   "number": 44,
   "title": "Wildcard Matching",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/wildcard-matching/",
   "page": "problems/leetcode_0044_wildcard_matching/index.html",
   "date": "2026-12-13",
   "card": "sablon-sa-zvezdicom",
   "summary": "Da li obrazac sa upitnikom i zvezdicom opisuje ceo tekst?",
   "topics": [
    "Recursion",
    "Strings",
    "Wildcard matching"
   ],
   "techniques": [
    "Dynamic programming",
    "Greedy",
    "Recursion",
    "Shift-And",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "Bit shifts",
    "let else",
    "? operator",
    "rposition",
    "Slice patterns",
    "split",
    "take_while",
    "zip"
   ],
   "best": "Komadi i bitovi",
   "chosen": [
    "Greedy",
    "Shift-And"
   ],
   "time": "O(m · n / 64)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija",
    "Tabela u jednom redu",
    "Poslednja zvezdica",
    "Komadi i bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 45,
   "title": "Jump Game II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/jump-game-ii/",
   "page": "problems/leetcode_0045_jump_game_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: najmanji broj skokova se ne sreće u tom obliku",
   "summary": "Stigni do poslednjeg mesta u nizu sa najmanje skokova.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Breadth-first search",
    "Brute force",
    "Dynamic programming",
    "Greedy",
    "Recursion"
   ],
   "structures": [
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "enumerate",
    "Slice",
    "while let"
   ],
   "best": "Slojevi",
   "chosen": [
    "Breadth-first search",
    "Greedy"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Tabela skokova",
    "Od kraja unazad",
    "Pretraga u širinu",
    "Slojevi"
   ],
   "lang": "rust"
  },
  {
   "number": 46,
   "title": "Permutations",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/permutations/",
   "page": "problems/leetcode_0046_permutations/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Svi redosledi u kojima mogu da stoje dati različiti brojevi.",
   "topics": [
    "Array",
    "Factorial",
    "Permutations"
   ],
   "techniques": [
    "Backtracking",
    "Heap's algorithm",
    "In-place modification",
    "Recursion",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "clone",
    "let else",
    "push and pop",
    "rposition",
    "sum and product",
    "swap and reverse",
    "Vec::insert",
    "with_capacity"
   ],
   "best": "Hipov algoritam",
   "chosen": [
    "Heap's algorithm"
   ],
   "time": "O(n · n!)",
   "space": "O(n)",
   "solutions": [
    "Umetanje",
    "Oznake uzetih",
    "Zamene u mestu",
    "Sledeći redosled",
    "Hipov algoritam"
   ],
   "lang": "rust"
  },
  {
   "number": 47,
   "title": "Permutations II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/permutations-ii/",
   "page": "problems/leetcode_0047_permutations_2/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Svi različiti redosledi datih brojeva, kad među njima može da bude jednakih.",
   "topics": [
    "Array",
    "Factorial",
    "Lexicographic order",
    "Permutations"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Counting",
    "In-place modification",
    "Recursion",
    "Skipping duplicates",
    "Sorting"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "chunk_by",
    "clone",
    "let else",
    "push and pop",
    "rposition",
    "Slice",
    "swap and reverse"
   ],
   "best": "Sledeći redosled",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n · K)",
   "space": "O(1)",
   "solutions": [
    "Svi, pa skup",
    "Preskakanje jednakih",
    "Zamene bez ponavljanja",
    "Brojanje vrednosti",
    "Sledeći redosled"
   ],
   "lang": "rust"
  },
  {
   "number": 48,
   "title": "Rotate Image",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rotate-image/",
   "page": "problems/leetcode_0048_rotate_image/index.html",
   "date": "2026-12-13",
   "card": "čeka: Okretanje i obrtanje tabele ili slike",
   "summary": "Okreni kvadratnu matricu za 90 stepeni udesno, bez druge matrice.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "In-place modification",
    "Matrix transpose"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "mem::swap",
    "split_at_mut",
    "swap and reverse",
    "zip"
   ],
   "best": "Obrni pa transponuj",
   "chosen": [
    "In-place modification",
    "Matrix transpose"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Nova matrica",
    "Četiri u krug",
    "Obrni pa transponuj"
   ],
   "lang": "rust"
  },
  {
   "number": 49,
   "title": "Group Anagrams",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/group-anagrams/",
   "page": "problems/leetcode_0049_group_anagrams/index.html",
   "date": "2026-12-13",
   "card": "grupisanje",
   "summary": "Spoji u grupe reči koje imaju ista slova.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Canonical form",
    "Counting",
    "Grouping consecutive runs",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "as_mut and as_ref",
    "entry",
    "into_values",
    "match",
    "or_default",
    "zip"
   ],
   "best": "Broj slova kao ključ",
   "chosen": [
    "Canonical form",
    "Counting"
   ],
   "time": "O(k · n)",
   "space": "O(n)",
   "solutions": [
    "Sa svakom grupom",
    "Sortiran spisak",
    "Sortirana slova kao ključ",
    "Broj slova kao ključ"
   ],
   "lang": "rust"
  },
  {
   "number": 50,
   "title": "Pow(x, n)",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/powx-n/",
   "page": "problems/leetcode_0050_pow/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: to su ugrađeni pow i checked_pow",
   "summary": "Izračunaj x na n za decimalan broj x i bilo koji 32-bitni ceo broj n.",
   "topics": [
    "Bit manipulation",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Divide and conquer",
    "Doubling",
    "Fast exponentiation"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "Bit shifts",
    "f64",
    "i32::MIN and i32::MAX",
    "unsigned_abs"
   ],
   "best": "Brzo stepenovanje",
   "chosen": [
    "Fast exponentiation"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Množenje redom",
    "Preko logaritma",
    "Rekurzija",
    "Brzo stepenovanje"
   ],
   "lang": "rust"
  },
  {
   "number": 51,
   "title": "N-Queens",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/n-queens/",
   "page": "problems/leetcode_0051_n_queens/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: zagonetka; raspoređivanje ide uz zadatak 37",
   "summary": "Postavi n dama na tablu n × n da se nijedne dve ne gledaju, i vrati sve takve table.",
   "topics": [
    "Bit manipulation",
    "N-Queens",
    "Permutations",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Pruning",
    "Symmetry"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "any and all",
    "Bit shifts",
    "clone",
    "push and pop",
    "repeat",
    "trailing_zeros and count_ones"
   ],
   "best": "Ogledalo",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Symmetry"
   ],
   "time": "O(n!)",
   "space": "O(n)",
   "solutions": [
    "Svi redosledi",
    "Pregled table",
    "Oznake",
    "Bitmaske",
    "Ogledalo"
   ],
   "lang": "rust"
  },
  {
   "number": 52,
   "title": "N-Queens II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/n-queens-ii/",
   "page": "problems/leetcode_0052_n_queens_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: zagonetka; raspoređivanje ide uz zadatak 37",
   "summary": "Na koliko načina n dama može da stane na tablu n × n, a da se nijedne dve ne gledaju.",
   "topics": [
    "Bit manipulation",
    "N-Queens",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Memoization",
    "Pruning",
    "Symmetry"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "any and all",
    "Bit shifts",
    "enumerate",
    "if let",
    "push and pop"
   ],
   "best": "Ogledalo",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Symmetry"
   ],
   "time": "O(n!)",
   "space": "O(n)",
   "solutions": [
    "Poređenje dama",
    "Bitmaske",
    "Pamćenje stanja",
    "Ogledalo"
   ],
   "lang": "rust"
  },
  {
   "number": 53,
   "title": "Maximum Subarray",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-subarray/",
   "page": "problems/leetcode_0053_maximum_subarray/index.html",
   "date": "2026-12-13",
   "card": "najduzi-deo",
   "summary": "Nađi neprekidan deo niza sa najvećim zbirom.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Divide and conquer",
    "Dynamic programming",
    "Kadane's algorithm",
    "Prefix sums",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "fold",
    "i32::MIN and i32::MAX",
    "Slice",
    "Slice patterns"
   ],
   "best": "Razlika zbirova",
   "chosen": [
    "Prefix sums"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Podeli pa vladaj",
    "Kadaneov algoritam",
    "Razlika zbirova"
   ],
   "lang": "rust"
  },
  {
   "number": 54,
   "title": "Spiral Matrix",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/spiral-matrix/",
   "page": "problems/leetcode_0054_spiral_matrix/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: spiralni obilazak tabele se retko traži",
   "summary": "Vrati sve brojeve tabele redom kojim ih obilazi spirala, od spolja ka sredini.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Matrix transpose",
    "Simulation",
    "Spiral traversal"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "checked_add_signed",
    "extend",
    "? operator",
    "rev",
    "Slice",
    "Vec::remove",
    "with_capacity"
   ],
   "best": "Četiri granice",
   "chosen": [
    "Spiral traversal"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Skini i okreni",
    "Oznake obiđenih",
    "Dužine delova",
    "Četiri granice"
   ],
   "lang": "rust"
  },
  {
   "number": 55,
   "title": "Jump Game",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/jump-game/",
   "page": "problems/leetcode_0055_jump_game/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: dostižnost skokovima se ne sreće u tom obliku",
   "summary": "Može li se skokovima stići do poslednjeg mesta u nizu?",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Greedy",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "enumerate",
    "rev",
    "Slice"
   ],
   "best": "Najdalje mesto",
   "chosen": [
    "Greedy"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Tabela dostižnih",
    "Od kraja unazad",
    "Najdalje mesto"
   ],
   "lang": "rust"
  },
  {
   "number": 56,
   "title": "Merge Intervals",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/merge-intervals/",
   "page": "problems/leetcode_0056_merge_intervals/index.html",
   "date": "2026-12-13",
   "card": "spajanje-opsega",
   "summary": "Spoji sve intervale koji se preklapaju ili dodiruju.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Greedy",
    "Sorting",
    "Sweep line"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "flat_map",
    "last_mut",
    "let else",
    "match guards",
    "retain",
    "sort_unstable_by_key",
    "zip"
   ],
   "best": "Sortiraj, pa spajaj",
   "chosen": [
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Upijanje",
    "Pokretna linija",
    "Tabela početaka",
    "Sortiraj, pa spajaj"
   ],
   "lang": "rust"
  },
  {
   "number": 57,
   "title": "Insert Interval",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/insert-interval/",
   "page": "problems/leetcode_0057_insert_interval/index.html",
   "date": "2026-12-13",
   "card": "spajanje-opsega",
   "summary": "Ubaci interval u uređen spisak razdvojenih i spoji sve što dodiruje.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Binary search",
    "In-place modification",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "last_mut",
    "match guards",
    "partition_point",
    "peekable",
    "splice",
    "while let",
    "with_capacity"
   ],
   "best": "Dve pretrage",
   "chosen": [
    "Binary search"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Dodaj, pa spoji sve",
    "Tri dela",
    "Dve pretrage"
   ],
   "lang": "rust"
  },
  {
   "number": 58,
   "title": "Length of Last Word",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/length-of-last-word/",
   "page": "problems/leetcode_0058_length_of_last_word/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: jedan red sa split_whitespace",
   "summary": "Koliko slova ima poslednja reč u tekstu?",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Grouping consecutive runs"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "rev",
    "split_whitespace",
    "str::find",
    "take_while",
    "trim"
   ],
   "best": "Odseci i nađi",
   "chosen": [
    "Grouping consecutive runs"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sve reči",
    "Prolaz sleva",
    "Od kraja",
    "Odseci i nađi"
   ],
   "lang": "rust"
  },
  {
   "number": 59,
   "title": "Spiral Matrix II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/spiral-matrix-ii/",
   "page": "problems/leetcode_0059_spiral_matrix_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: spiralno popunjavanje tabele se retko traži",
   "summary": "Popuni tabelu n × n brojevima od 1 do n² redom kojim ide spirala.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Matrix transpose",
    "Simulation",
    "Spiral traversal"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "checked_add_signed",
    "? operator",
    "rev",
    "Slice",
    "Vec::insert"
   ],
   "best": "Prsten po prsten",
   "chosen": [
    "Spiral traversal"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Iznutra ka spolja",
    "Hodanje po tabeli",
    "Formula za polje",
    "Prsten po prsten"
   ],
   "lang": "rust"
  },
  {
   "number": 60,
   "title": "Permutation Sequence",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/permutation-sequence/",
   "page": "problems/leetcode_0060_permutation_sequence/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: k-ti redosled po redu se retko traži",
   "summary": "Nađi k-ti po redu od svih n! redosleda cifara od 1 do n, bez pravljenja ostalih.",
   "topics": [
    "Bit manipulation",
    "Factorial",
    "Factorial number system",
    "Lexicographic order",
    "Math",
    "Permutations"
   ],
   "techniques": [
    "Brute force",
    "Quickselect"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "char::from",
    "rposition",
    "sum and product",
    "swap and reverse",
    "Vec::remove",
    "with_capacity"
   ],
   "best": "Cifre u jednom broju",
   "chosen": [
    "Quickselect"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sledeći redosled",
    "Preskakanje blokova",
    "Od kraja",
    "Cifre u jednom broju"
   ],
   "lang": "rust"
  },
  {
   "number": 61,
   "title": "Rotate List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rotate-list/",
   "page": "problems/leetcode_0061_rotate_list/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: za niz postoji rotate_right, a povezane liste su retke",
   "summary": "Pomeri povezanu listu za k mesta udesno.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Brute force",
    "Cycle and stride",
    "In-place modification",
    "Reversing a linked list"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "let else",
    "&mut Option",
    "Option<Box<T>>",
    "rotate_left and rotate_right",
    "take",
    "while let"
   ],
   "best": "Jedan rez",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Jedan po jedan",
    "Čvorovi u nizu",
    "Tri obrtanja",
    "Jedan rez"
   ],
   "lang": "rust"
  },
  {
   "number": 62,
   "title": "Unique Paths",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-paths/",
   "page": "problems/leetcode_0062_unique_paths/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: broj puteva kroz praznu mrežu je samo formula",
   "summary": "Na koliko načina se, samo udesno i nadole, stiže iz gornjeg levog u donji desni ugao tabele.",
   "topics": [
    "Binomial coefficients",
    "Combinations",
    "Grid traversal",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Memoization",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "Slice"
   ],
   "best": "Formula",
   "chosen": [],
   "time": "O(min(m, n))",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Jedan red tabele",
    "Formula"
   ],
   "lang": "rust"
  },
  {
   "number": 63,
   "title": "Unique Paths II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-paths-ii/",
   "page": "problems/leetcode_0063_unique_paths_2/index.html",
   "date": "2026-12-13",
   "card": "najjeftiniji-put",
   "summary": "Broj puteva udesno i nadole kroz tabelu u kojoj su neka polja zauzeta.",
   "topics": [
    "Array",
    "Binomial coefficients",
    "Bit manipulation",
    "Grid traversal",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Inclusion-exclusion",
    "Memoization",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "if let",
    "Slice",
    "wrapping_add",
    "zip"
   ],
   "best": "Jedan red tabele",
   "chosen": [
    "Dynamic programming",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Oduzimanje prepreka",
    "Jedan red tabele"
   ],
   "lang": "rust"
  },
  {
   "number": 64,
   "title": "Minimum Path Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-path-sum/",
   "page": "problems/leetcode_0064_minimum_path_sum/index.html",
   "date": "2026-12-13",
   "card": "najjeftiniji-put",
   "summary": "Najmanji zbir cena na putu udesno i nadole kroz tabelu.",
   "topics": [
    "Array",
    "Grid traversal",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dijkstra's algorithm",
    "Dynamic programming",
    "In-place modification",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "BinaryHeap",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "match",
    "Reverse",
    "Slice",
    "while let"
   ],
   "best": "Jedan red tabele",
   "chosen": [
    "Dynamic programming",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Dajkstrin algoritam",
    "Tabela u ulazu",
    "Jedan red tabele"
   ],
   "lang": "rust"
  },
  {
   "number": 65,
   "title": "Valid Number",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/valid-number/",
   "page": "problems/leetcode_0065_valid_number/index.html",
   "date": "2026-12-13",
   "card": "čeka: Čitanje brojeva iz nepouzdanog teksta",
   "summary": "Da li je ceo tekst ispravno zapisan broj, sa znakom, tačkom i izložiocem po želji?",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Finite automaton",
    "Recursive descent parsing",
    "Simulation"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "const",
    "enumerate",
    "f64",
    "match",
    "matches!",
    "parse",
    "split_once",
    "strip_prefix"
   ],
   "best": "Tri zastavice",
   "chosen": [
    "Finite automaton"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Biblioteka",
    "Deo po deo",
    "Tabela stanja",
    "Tri zastavice"
   ],
   "lang": "rust"
  },
  {
   "number": 66,
   "title": "Plus One",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/plus-one/",
   "page": "problems/leetcode_0066_plus_one/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: velike brojeve uvećava gotova biblioteka",
   "summary": "Dodaj jedan broju koji je zapisan kao niz cifara.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Carry propagation",
    "Digit by digit",
    "In-place modification"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "fill",
    "match",
    "push and pop",
    "rev",
    "rposition",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Stani čim možeš",
   "chosen": [
    "Carry propagation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Prenos kroz ceo broj",
    "Poslednja koja nije 9",
    "Stani čim možeš"
   ],
   "lang": "rust"
  },
  {
   "number": 67,
   "title": "Add Binary",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/add-binary/",
   "page": "problems/leetcode_0067_add_binary/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: velike brojeve sabira gotova biblioteka",
   "summary": "Saberi dva binarna broja zadata kao tekst.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Math",
    "Strings"
   ],
   "techniques": [
    "Block-wise addition",
    "Carry propagation",
    "Digit by digit",
    "In-place modification"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "Bit shifts",
    "chunks",
    "const",
    "fill",
    "from_be_bytes and to_be_bytes",
    "match guards",
    "overflowing_add",
    "rev",
    "String::from_utf8",
    "swap and reverse",
    "Vec::insert",
    "with_capacity"
   ],
   "best": "Osam cifara odjednom",
   "chosen": [
    "Block-wise addition",
    "Carry propagation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Cifra po cifra",
    "XOR i AND",
    "Izmena u mestu",
    "Osam cifara odjednom"
   ],
   "lang": "rust"
  },
  {
   "number": 68,
   "title": "Text Justification",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/text-justification/",
   "page": "problems/leetcode_0068_text_justification/index.html",
   "date": "2026-12-13",
   "card": "čeka: Prelom teksta u redove",
   "summary": "Složi reči u redove iste širine, sa poravnatom i levom i desnom ivicom.",
   "topics": [
    "Strings",
    "Text wrapping"
   ],
   "techniques": [
    "Binary search",
    "Greedy",
    "Prefix sums",
    "Simulation"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "enumerate",
    "join and concat",
    "partition_point",
    "push and pop",
    "repeat",
    "Slice",
    "with_capacity"
   ],
   "best": "Deljenje",
   "chosen": [
    "Greedy",
    "Simulation"
   ],
   "time": "O(k · n)",
   "space": "O(k)",
   "solutions": [
    "Razmak po razmak",
    "Mesta reči",
    "Deljenje"
   ],
   "lang": "rust"
  },
  {
   "number": 69,
   "title": "Sqrt(x)",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/sqrtx/",
   "page": "problems/leetcode_0069_sqrt/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: to je ugrađeni isqrt",
   "summary": "Nađi ceo deo kvadratnog korena, bez gotovih funkcija za koren i stepen.",
   "topics": [
    "Bit manipulation",
    "Math"
   ],
   "techniques": [
    "Binary search",
    "Branchless search",
    "Brute force",
    "Digit by digit",
    "Newton's method"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "i64::from",
    "leading_zeros and ilog2",
    "rev"
   ],
   "best": "Njutnova metoda",
   "chosen": [
    "Newton's method"
   ],
   "time": "O(log log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Binarna pretraga",
    "Bit po bit",
    "Njutnova metoda"
   ],
   "lang": "rust"
  },
  {
   "number": 70,
   "title": "Climbing Stairs",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/climbing-stairs/",
   "page": "problems/leetcode_0070_climbing_stairs/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: Fibonačijev niz, dobar samo kao prvi primer",
   "summary": "Na koliko načina se može popeti uz n stepenika, skokovima od jednog ili dva.",
   "topics": [
    "Fibonacci numbers",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Doubling",
    "Dynamic programming",
    "Fast exponentiation",
    "Matrix exponentiation",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "leading_zeros and ilog2",
    "rev",
    "Slice"
   ],
   "best": "Dve promenljive",
   "chosen": [
    "Dynamic programming"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Rekurzija sa pamćenjem",
    "Dve promenljive",
    "Stepenovanje matrice"
   ],
   "lang": "rust"
  },
  {
   "number": 71,
   "title": "Simplify Path",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/simplify-path/",
   "page": "problems/leetcode_0071_simplify_path/index.html",
   "date": "2026-12-13",
   "card": "čeka: Sređivanje putanje",
   "summary": "Najkraći zapis apsolutne putanje fajla, bez tačaka i viška kosih crta.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "In-place modification",
    "Read and write pointers"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "copy_within",
    "join and concat",
    "match",
    "match guards",
    "push and pop",
    "rev",
    "rposition",
    "split",
    "String::from_utf8",
    "Vec::drain",
    "while let",
    "with_capacity"
   ],
   "best": "Stek u samom tekstu",
   "chosen": [
    "In-place modification",
    "Read and write pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Brisanje parova",
    "Stek imena",
    "Zdesna nalevo",
    "Stek u samom tekstu"
   ],
   "lang": "rust"
  },
  {
   "number": 72,
   "title": "Edit Distance",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/edit-distance/",
   "page": "problems/leetcode_0072_edit_distance/index.html",
   "date": "2026-12-13",
   "card": "slican-tekst",
   "summary": "Najmanji broj dodavanja, brisanja i zamena slova od jedne reči do druge.",
   "topics": [
    "Bit manipulation",
    "Edit distance",
    "Grid traversal",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Breadth-first search",
    "Brute force",
    "Dynamic programming",
    "Myers' bit-parallel algorithm",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Array",
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "Bit shifts",
    "chunks",
    "const",
    "enumerate",
    "match",
    "match guards",
    "Slice patterns",
    "wrapping_add"
   ],
   "best": "Kolona kao bitovi",
   "chosen": [
    "Myers' bit-parallel algorithm"
   ],
   "time": "O(m · n / 64)",
   "space": "O(m)",
   "solutions": [
    "Gruba sila",
    "Jedan red tabele",
    "Talasi po dijagonalama",
    "Kolona kao bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 73,
   "title": "Set Matrix Zeroes",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/set-matrix-zeroes/",
   "page": "problems/leetcode_0073_set_matrix_zeroes/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: ušteda dve oznake po tabeli retko vredi zamršenijeg koda",
   "summary": "Za svaku nulu u tabeli obriši ceo njen red i celu kolonu, u istoj tabeli.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "First row and column as markers",
    "In-place modification"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "clone",
    "enumerate",
    "fill",
    "let else",
    "mem::take",
    "position",
    "split_first and split_last",
    "zip"
   ],
   "best": "Red koji ionako nestaje",
   "chosen": [
    "First row and column as markers"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Kopija tabele",
    "Dva spiska oznaka",
    "Prvi red i prva kolona",
    "Red koji ionako nestaje"
   ],
   "lang": "rust"
  },
  {
   "number": 74,
   "title": "Search a 2D Matrix",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/search-a-2d-matrix/",
   "page": "problems/leetcode_0074_search_2d_matrix/index.html",
   "date": "2026-12-13",
   "card": "opseg-u-uredjenom",
   "summary": "Da li je broj u tabeli čiji redovi, nalepljeni jedan na drugi, čine uređen niz?",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Staircase search"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "binary_search",
    "is_some_and and is_none_or",
    "partition_point"
   ],
   "best": "Red, pa kolona",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log(m · n))",
   "space": "O(1)",
   "solutions": [
    "Ceo prolaz",
    "Stepenice iz ugla",
    "Kao jedan niz",
    "Red, pa kolona"
   ],
   "lang": "rust"
  },
  {
   "number": 75,
   "title": "Sort Colors",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sort-colors/",
   "page": "problems/leetcode_0075_sort_colors/index.html",
   "date": "2026-12-13",
   "card": "grupisanje",
   "summary": "Uredi niz koji sadrži samo 0, 1 i 2, u mestu i bez ugrađenog sortiranja.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Dutch national flag",
    "In-place modification",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "fill",
    "match",
    "Slice",
    "split_at_mut",
    "swap and reverse"
   ],
   "best": "Prebrojavanje",
   "chosen": [
    "Counting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Zamena suseda",
    "Holandska zastava",
    "Tri granice",
    "Prebrojavanje"
   ],
   "lang": "rust"
  },
  {
   "number": 76,
   "title": "Minimum Window Substring",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/minimum-window-substring/",
   "page": "problems/leetcode_0076_minimum_window/index.html",
   "date": "2026-12-13",
   "card": "najduzi-deo",
   "summary": "Nađi najkraći deo teksta koji sadrži sva slova drugog teksta, sa ponavljanjima.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Counting",
    "Direct addressing",
    "Sliding window",
    "Two pointers"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "is_some_and and is_none_or",
    "let else",
    "match"
   ],
   "best": "Klizni prozor",
   "chosen": [
    "Counting",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(k)",
   "solutions": [
    "Gruba sila",
    "Pretraga dužine",
    "Klizni prozor",
    "Samo tražena slova"
   ],
   "lang": "rust"
  },
  {
   "number": 77,
   "title": "Combinations",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/combinations/",
   "page": "problems/leetcode_0077_combinations/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Sve kombinacije od k brojeva izabranih između 1 i n",
   "topics": [
    "Binomial coefficients",
    "Bit manipulation",
    "Combinations",
    "Lexicographic order",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Gosper's hack",
    "In-place modification",
    "Pruning",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "extend",
    "fold",
    "let else",
    "push and pop",
    "rposition",
    "trailing_zeros and count_ones",
    "with_capacity"
   ],
   "best": "Sledeća kombinacija",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(k · K)",
   "space": "O(k)",
   "solutions": [
    "Sve maske",
    "Vraćanje unazad",
    "Gosperov postupak",
    "Sledeća kombinacija"
   ],
   "lang": "rust"
  },
  {
   "number": 78,
   "title": "Subsets",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/subsets/",
   "page": "problems/leetcode_0078_subsets/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Svi podskupovi niza različitih brojeva, zajedno sa praznim i celim",
   "topics": [
    "Array",
    "Bit manipulation",
    "Recursion",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Doubling",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "enumerate",
    "extend",
    "push and pop",
    "Slice",
    "trailing_zeros and count_ones",
    "with_capacity"
   ],
   "best": "Udvostručavanje",
   "chosen": [
    "Doubling"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(1)",
   "solutions": [
    "Vraćanje unazad",
    "Bitmaske",
    "Udvostručavanje"
   ],
   "lang": "rust"
  },
  {
   "number": 79,
   "title": "Word Search",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/word-search/",
   "page": "problems/leetcode_0079_word_search/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: reč na tabli slova je igra",
   "summary": "Može li reč da se pročita idući po susednim poljima table, bez ponavljanja polja?",
   "topics": [
    "Bit manipulation",
    "Grid traversal",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Depth-first search",
    "In-place modification",
    "Pruning"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "flat_map",
    "get",
    "let else",
    "Slice patterns",
    "step_by",
    "trailing_zeros and count_ones",
    "wrapping_add",
    "zip"
   ],
   "best": "Prvo dostižna polja",
   "chosen": [
    "Backtracking",
    "Depth-first search",
    "Pruning"
   ],
   "time": "O(m · n · 3ᵏ)",
   "space": "O(k)",
   "solutions": [
    "Tabela posećenih",
    "Oznaka u tabli",
    "Tabla kao broj",
    "Prvo dostižna polja"
   ],
   "lang": "rust"
  },
  {
   "number": 80,
   "title": "Remove Duplicates from Sorted Array II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/",
   "page": "problems/leetcode_0080_remove_duplicates_2/index.html",
   "date": "2026-12-13",
   "card": "bez-duplikata",
   "summary": "U sortiranom nizu ostavi svaku vrednost najviše dvaput.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Counting",
    "Doubling",
    "In-place modification",
    "Read and write pointers",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "entry",
    "fill",
    "let else",
    "partition_point",
    "position",
    "Vec::remove",
    "windows"
   ],
   "best": "Dva mesta unazad",
   "chosen": [
    "Read and write pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Izbacivanje",
    "Prebrojavanje",
    "Skokovi do kraja grupe",
    "Dva mesta unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 81,
   "title": "Search in Rotated Sorted Array II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/search-in-rotated-sorted-array-ii/",
   "page": "problems/leetcode_0081_search_rotated_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: kružni niz je VecDeque, a on već ima binary_search",
   "summary": "Da li broj postoji u uređenom, pa zarotiranom nizu u kom brojevi smeju da se ponavljaju",
   "topics": [
    "Array",
    "Binary search",
    "Rotated array"
   ],
   "techniques": [
    "Binary search",
    "Divide and conquer",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "binary_search",
    "chunks_exact",
    "fold",
    "let else",
    "rposition",
    "Slice"
   ],
   "best": "Bez kraja",
   "chosen": [
    "Binary search"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Sortirana polovina",
    "Obe polovine",
    "Bez kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 82,
   "title": "Remove Duplicates from Sorted List II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/",
   "page": "problems/leetcode_0082_remove_duplicates_list_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste su retke; za nizove važi kartica o duplikatima",
   "summary": "Iz sortirane povezane liste izbaci svaku vrednost koja se ponavlja.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "Counting",
    "Direct addressing",
    "Dummy head node",
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Array",
    "Linked list"
   ],
   "rust": [
    "as_mut and as_ref",
    "is_some_and and is_none_or",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Option::insert",
    "take",
    "take_if",
    "while let"
   ],
   "best": "Mesto umesto čvora",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Prebrojavanje",
    "Rekurzija",
    "Čuvar na početku",
    "Mesto umesto čvora"
   ],
   "lang": "rust"
  },
  {
   "number": 83,
   "title": "Remove Duplicates from Sorted List",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-list/",
   "page": "problems/leetcode_0083_remove_duplicates_list/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste su retke; za nizove važi kartica o duplikatima",
   "summary": "U sortiranoj povezanoj listi ostavi svaku vrednost samo jednom.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "dedup",
    "is_some_and and is_none_or",
    "? operator",
    "Option<Box<T>>",
    "rev",
    "take",
    "take_if",
    "while let"
   ],
   "best": "U mestu",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Preko niza",
    "Rekurzija",
    "U mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 84,
   "title": "Largest Rectangle in Histogram",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/largest-rectangle-in-histogram/",
   "page": "problems/leetcode_0084_largest_rectangle/index.html",
   "date": "2026-12-13",
   "card": "čeka: Najbliži manji ili veći, i najveći pravougaonik",
   "summary": "Nađi površinu najvećeg pravougaonika koji staje unutar stubova.",
   "topics": [
    "Array",
    "Histogram"
   ],
   "techniques": [
    "Brute force",
    "Divide and conquer",
    "Monotonic stack",
    "Nearest smaller element",
    "Recursion"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "chain",
    "enumerate",
    "get",
    "match",
    "push and pop",
    "rev",
    "Slice",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Stek u jednom prolazu",
   "chosen": [
    "Monotonic stack",
    "Nearest smaller element"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Podeli pa vladaj",
    "Najbliži niži",
    "Stek u jednom prolazu"
   ],
   "lang": "rust"
  },
  {
   "number": 85,
   "title": "Maximal Rectangle",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/maximal-rectangle/",
   "page": "problems/leetcode_0085_maximal_rectangle/index.html",
   "date": "2026-12-13",
   "card": "čeka: Najbliži manji ili veći, i najveći pravougaonik",
   "summary": "Nađi površinu najvećeg pravougaonika od samih jedinica u tabeli.",
   "topics": [
    "Array",
    "Histogram"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Monotonic stack",
    "Nearest smaller element",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "chain",
    "enumerate",
    "push and pop",
    "rev",
    "take_while",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Histogram po redu",
   "chosen": [
    "Monotonic stack",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Širine po redovima",
    "Visina i granice",
    "Histogram po redu"
   ],
   "lang": "rust"
  },
  {
   "number": 86,
   "title": "Partition List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/partition-list/",
   "page": "problems/leetcode_0086_partition_list/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste su retke; za nizove postoji partition",
   "summary": "Premesti čvorove manje od x ispred ostalih, bez promene redosleda unutar obe grupe.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "In-place modification",
    "Recursion",
    "Stable partition"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "extend",
    "mem::replace",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Option::insert",
    "partition",
    "push and pop",
    "take",
    "while let"
   ],
   "best": "Izvuci velike",
   "chosen": [
    "Stable partition"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Čvorovi u nizovima",
    "Rekurzija",
    "Dve liste",
    "Izvuci velike"
   ],
   "lang": "rust"
  },
  {
   "number": 87,
   "title": "Scramble String",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/scramble-string/",
   "page": "problems/leetcode_0087_scramble_string/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: takvo mešanje slova nema primenu",
   "summary": "Može li reč da nastane od druge ponavljanjem podele na dva dela i zamene mesta",
   "topics": [
    "Bit manipulation",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Counting",
    "Dynamic programming",
    "Interval DP",
    "Memoization",
    "Pruning",
    "Recursion"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "Bit shifts",
    "enumerate",
    "Lifetimes",
    "Slice",
    "split_at_mut",
    "zip"
   ],
   "best": "Tabela sa bitovima",
   "chosen": [
    "Bitmask",
    "Interval DP"
   ],
   "time": "O(n⁴ / 64)",
   "space": "O(n²)",
   "solutions": [
    "Gruba sila",
    "Provera slova",
    "Pamćenje",
    "Tabela sa bitovima"
   ],
   "lang": "rust"
  },
  {
   "number": 88,
   "title": "Merge Sorted Array",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/merge-sorted-array/",
   "page": "problems/leetcode_0088_merge_sorted_array/index.html",
   "date": "2026-12-13",
   "card": "spajanje-uredjenih",
   "summary": "Spoji dva uređena niza u prvi, koji na kraju ima dovoljno praznih mesta",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "In-place modification",
    "Merging sorted arrays",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "copy_within",
    "partition_point",
    "rev",
    "Slice"
   ],
   "best": "Od kraja",
   "chosen": [
    "Merging sorted arrays",
    "Two pointers"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Dopiši i sortiraj",
    "Umetanje",
    "Kopija prvog niza",
    "Od kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 89,
   "title": "Gray Code",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/gray-code/",
   "page": "problems/leetcode_0089_gray_code/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: formula od jednog reda, korisna samo uz merne uređaje",
   "summary": "Poređaj sve n-bitne brojeve tako da se susedni razlikuju u tačno jednom bitu",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Gray code",
    "Math"
   ],
   "techniques": [
    "Doubling",
    "Greedy",
    "Symmetry"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "rev",
    "trailing_zeros and count_ones",
    "while let",
    "with_capacity"
   ],
   "best": "Formula",
   "chosen": [],
   "time": "O(2ⁿ)",
   "space": "O(1)",
   "solutions": [
    "Pohlepno",
    "Ogledalo",
    "Jedan bit po koraku",
    "Formula"
   ],
   "lang": "rust"
  },
  {
   "number": 90,
   "title": "Subsets II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/subsets-ii/",
   "page": "problems/leetcode_0090_subsets_2/index.html",
   "date": "2026-12-13",
   "card": "sve-kombinacije",
   "summary": "Svi različiti podskupovi niza u kome brojevi mogu da se ponavljaju",
   "topics": [
    "Array",
    "Bit manipulation",
    "Recursion",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Doubling",
    "Recursion",
    "Skipping duplicates",
    "Sorting"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "enumerate",
    "extend",
    "push and pop",
    "Slice",
    "trailing_zeros and count_ones",
    "with_capacity"
   ],
   "best": "Udvostručavanje",
   "chosen": [
    "Doubling",
    "Skipping duplicates",
    "Sorting"
   ],
   "time": "O(n · K)",
   "space": "O(1)",
   "solutions": [
    "Skup viđenih",
    "Izabrane maske",
    "Vraćanje unazad",
    "Udvostručavanje"
   ],
   "lang": "rust"
  },
  {
   "number": 91,
   "title": "Decode Ways",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/decode-ways/",
   "page": "problems/leetcode_0091_decode_ways/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: brojanje tumačenja poruke nema primenu",
   "summary": "Na koliko načina se niz cifara može pročitati kao slova od 1 do 26.",
   "topics": [
    "Fibonacci numbers",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Grouping consecutive runs",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "chunk_by",
    "fold",
    "get",
    "if let",
    "match",
    "Slice patterns",
    "wrapping_add"
   ],
   "best": "Dve promenljive",
   "chosen": [
    "Dynamic programming"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Dve promenljive",
    "Nezavisni komadi"
   ],
   "lang": "rust"
  },
  {
   "number": 92,
   "title": "Reverse Linked List II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reverse-linked-list-ii/",
   "page": "problems/leetcode_0092_reverse_list_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste su retke; za nizove postoji reverse nad isečkom",
   "summary": "Obrni deo povezane liste između dva zadata mesta.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "In-place modification",
    "Recursion",
    "Reversing a linked list",
    "Two pointers"
   ],
   "structures": [
    "Linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "let else",
    "mem::swap",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "push and pop",
    "Slice patterns",
    "take",
    "while let",
    "with_capacity"
   ],
   "best": "Iseci i vrati",
   "chosen": [
    "In-place modification",
    "Reversing a linked list"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Zamena vrednosti",
    "Stek",
    "Rekurzija",
    "Iseci i vrati"
   ],
   "lang": "rust"
  },
  {
   "number": 93,
   "title": "Restore IP Addresses",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/restore-ip-addresses/",
   "page": "problems/leetcode_0093_restore_ip_addresses/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: tekst adrese u praksi već ima tačke, a čita ga IpAddr",
   "summary": "Vrati tri tačke u niz cifara tako da nastanu sve ispravne IP adrese.",
   "topics": [
    "Combinations",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Breadth-first search",
    "Brute force",
    "Pruning",
    "Recursion"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "format!",
    "join and concat",
    "Lifetimes",
    "match",
    "parse",
    "push and pop",
    "split_at",
    "with_capacity"
   ],
   "best": "Tri dužine",
   "chosen": [
    "Pruning"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Deo po deo",
    "Vraćanje unazad",
    "Tri dužine"
   ],
   "lang": "rust"
  },
  {
   "number": 94,
   "title": "Binary Tree Inorder Traversal",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/binary-tree-inorder-traversal/",
   "page": "problems/leetcode_0094_inorder_traversal/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Vrati vrednosti binarnog stabla redom: levo podstablo, čvor, desno podstablo.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "Morris traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Recursion",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Rekurzija",
    "Sopstveni stek",
    "Morisov obilazak"
   ],
   "lang": "rust"
  },
  {
   "number": 95,
   "title": "Unique Binary Search Trees II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-binary-search-trees-ii/",
   "page": "problems/leetcode_0095_unique_bst_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: nabrajanje oblika stabala nema primenu",
   "summary": "Sva različita stabla pretrage sa brojevima od 1 do n",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Catalan numbers",
    "Recursion"
   ],
   "techniques": [
    "Divide and conquer",
    "Dynamic programming",
    "Interval DP",
    "Recursion",
    "Structural sharing"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "take"
   ],
   "best": "Deljena podstabla",
   "chosen": [
    "Interval DP",
    "Structural sharing"
   ],
   "time": "O(Cₙ)",
   "space": "O(Cₙ)",
   "solutions": [
    "Rekurzija po opsegu",
    "Po broju čvorova",
    "Dodavanje najvećeg",
    "Deljena podstabla"
   ],
   "lang": "rust"
  },
  {
   "number": 96,
   "title": "Unique Binary Search Trees",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-binary-search-trees/",
   "page": "problems/leetcode_0096_unique_bst/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: broj oblika stabala je samo formula",
   "summary": "Broj različitih stabala pretrage sa brojevima od 1 do n",
   "topics": [
    "Binary search tree",
    "Binomial coefficients",
    "Catalan numbers",
    "Grid traversal",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "sum and product"
   ],
   "best": "Formula",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Tabela",
    "Putevi",
    "Formula"
   ],
   "lang": "rust"
  },
  {
   "number": 97,
   "title": "Interleaving String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/interleaving-string/",
   "page": "problems/leetcode_0097_interleaving_string/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: provera da li je tekst ispreplitan nema primenu",
   "summary": "Može li treća reč da nastane mešanjem prve dve, a da slova svake zadrže redosled.",
   "topics": [
    "Bit manipulation",
    "Grid traversal",
    "Interleaving",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Branchless search",
    "Brute force",
    "Dynamic programming",
    "Memoization",
    "Recursion",
    "Rolling array",
    "Shift-And"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "Bit shifts",
    "enumerate",
    "get",
    "let else",
    "Lifetimes",
    "rev",
    "split_first and split_last"
   ],
   "best": "Dijagonale kao bitovi",
   "chosen": [
    "Bitmask",
    "Dynamic programming",
    "Shift-And"
   ],
   "time": "O(m · n / 64)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Jedan red tabele",
    "Dijagonale kao bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 98,
   "title": "Validate Binary Search Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/validate-binary-search-tree/",
   "page": "problems/leetcode_0098_validate_bst/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Da li je binarno stablo ispravno stablo pretrage: levo od svakog čvora sve manje, a desno sve veće?",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Depth-first search",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree"
   ],
   "rust": [
    "any and all",
    "borrow and borrow_mut",
    "i32::MIN and i32::MAX",
    "i64::from",
    "impl Fn",
    "is_some_and and is_none_or",
    "let else",
    "Option::replace",
    "Rc and RefCell",
    "windows"
   ],
   "best": "Granice odozgo",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Pregled podstabala",
    "Spisak po redu",
    "Prethodna vrednost",
    "Granice odozgo"
   ],
   "lang": "rust"
  },
  {
   "number": 99,
   "title": "Recover Binary Search Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/recover-binary-search-tree/",
   "page": "problems/leetcode_0099_recover_bst/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: popravka tačno dva zamenjena čvora se ne sreće",
   "summary": "U stablu pretrage su dve vrednosti greškom zamenjene. Vrati ih na mesto, bez promene oblika.",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "In-place modification",
    "Morris traversal",
    "Recursion",
    "Sorting",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "if let",
    "mem::swap",
    "Option::replace",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Dva pada u obilasku",
   "chosen": [
    "Depth-first search",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Spisak pa sortiranje",
    "Dva pada u obilasku",
    "Morisov obilazak"
   ],
   "lang": "rust"
  },
  {
   "number": 100,
   "title": "Same Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/same-tree/",
   "page": "problems/leetcode_0100_same_tree/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Proveri da li dva binarna stabla imaju isti oblik i iste vrednosti.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Breadth-first search",
    "Canonical form",
    "Depth-first search",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "flat_map",
    "format!",
    "let else",
    "match",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Zapis u tekst",
    "Nivo po nivo",
    "Stek parova",
    "Rekurzija"
   ],
   "lang": "rust"
  },
  {
   "number": 101,
   "title": "Symmetric Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/symmetric-tree/",
   "page": "problems/leetcode_0101_symmetric_tree/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: da li je stablo samo sebi ogledalo ne pita se u stvarnim programima; poređenje dva stabla pokriva zadatak 100",
   "summary": "Proveri da li je binarno stablo simetrično oko svog korena.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "flat_map",
    "let else",
    "match",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "rev",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Okrenuta kopija",
    "Nivo po nivo",
    "Stek parova",
    "Rekurzija"
   ],
   "lang": "rust"
  },
  {
   "number": 102,
   "title": "Binary Tree Level Order Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-level-order-traversal/",
   "page": "problems/leetcode_0102_level_order/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Vrati vrednosti binarnog stabla po nivoima, svaki nivo kao poseban spisak sleva nadesno.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Grouping consecutive runs",
    "Level-order traversal",
    "Recursion",
    "Sorting",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "chunk_by",
    "clone",
    "extend",
    "let else",
    "mem::swap",
    "Rc and RefCell",
    "Vec::drain",
    "with_capacity"
   ],
   "best": "Tekući i sledeći nivo",
   "chosen": [
    "Breadth-first search",
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Od korena za svaki nivo",
    "Sortiranje po dubini",
    "Rekurzija sa dubinom",
    "Red sa brojanjem",
    "Tekući i sledeći nivo"
   ],
   "lang": "rust"
  },
  {
   "number": 103,
   "title": "Binary Tree Zigzag Level Order Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/",
   "page": "problems/leetcode_0103_zigzag_level_order/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: naizmeničan smer čitanja se u programima ne sreće, a obično čitanje po nivoima je zadatak 102",
   "summary": "Vrati vrednosti binarnog stabla po nivoima, ali tako da svaki drugi nivo ide zdesna nalevo.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "enumerate",
    "extend",
    "mem::swap",
    "push and pop",
    "Rc and RefCell",
    "swap and reverse",
    "Vec::drain",
    "while let",
    "with_capacity"
   ],
   "best": "Naknadno obrtanje",
   "chosen": [
    "Breadth-first search",
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Naknadno obrtanje",
    "Upis na dva kraja",
    "Upis na izračunato mesto",
    "Dva steka"
   ],
   "lang": "rust"
  },
  {
   "number": 104,
   "title": "Maximum Depth of Binary Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
   "page": "problems/leetcode_0104_max_depth/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Nađi broj čvorova na najdužem putu od korena do lista binarnog stabla.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Morris traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "VecDeque"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "extend",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Nivo po nivo",
    "Stek sa dubinama",
    "Morisov obilazak",
    "Rekurzija"
   ],
   "lang": "rust"
  },
  {
   "number": 105,
   "title": "Construct Binary Tree from Preorder and Inorder Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
   "page": "problems/leetcode_0105_tree_from_preorder_inorder/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: stablo se u programima čuva sa vezama ili oznakama praznih mesta, a ne kao dva obilaska",
   "summary": "Napravi binarno stablo od njegovog preorder i inorder zapisa.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Divide and conquer",
    "Recursion",
    "Tree from traversals",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "HashMap",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "? operator",
    "peekable",
    "position",
    "push and pop",
    "Rc and RefCell",
    "Slice",
    "split_at",
    "split_first and split_last",
    "while let",
    "with_capacity"
   ],
   "best": "Granica podstabla",
   "chosen": [
    "Recursion",
    "Tree from traversals"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Sečenje nizova",
    "Tabela mesta",
    "Sopstveni stek",
    "Granica podstabla"
   ],
   "lang": "rust"
  },
  {
   "number": 106,
   "title": "Construct Binary Tree from Inorder and Postorder Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/",
   "page": "problems/leetcode_0106_tree_from_inorder_postorder/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: stablo se u programima čuva sa vezama ili oznakama praznih mesta, a ne kao dva obilaska",
   "summary": "Napravi binarno stablo od njegovog inorder i postorder zapisa.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Divide and conquer",
    "Recursion",
    "Symmetry",
    "Tree from traversals",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "HashMap",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "is_some_and and is_none_or",
    "? operator",
    "peekable",
    "position",
    "push and pop",
    "Rc and RefCell",
    "rev",
    "Slice",
    "split_at",
    "split_first and split_last",
    "while let",
    "with_capacity"
   ],
   "best": "Granica podstabla",
   "chosen": [
    "Recursion",
    "Tree from traversals"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Sečenje nizova",
    "Tabela mesta",
    "Gotova podstabla",
    "Stek otpozadi",
    "Granica podstabla"
   ],
   "lang": "rust"
  },
  {
   "number": 107,
   "title": "Binary Tree Level Order Traversal II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/",
   "page": "problems/leetcode_0107_level_order_bottom/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Vrati vrednosti binarnog stabla po nivoima, od najdubljeg nivoa do korena.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "let else",
    "mem::swap",
    "Rc and RefCell",
    "rev",
    "split_first and split_last",
    "swap and reverse",
    "Vec::drain",
    "Vec::insert",
    "with_capacity"
   ],
   "best": "Obrtanje na kraju",
   "chosen": [
    "Breadth-first search",
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Ubacivanje na početak",
    "Obrtanje na kraju",
    "Prvo visina",
    "Jedan spisak od kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 108,
   "title": "Convert Sorted Array to Binary Search Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/",
   "page": "problems/leetcode_0108_sorted_array_to_bst/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: u uređenom nizu se traži binarnom pretragom, a za podatke koji se menjaju postoji BTreeMap",
   "summary": "Od uređenog niza napravi uravnoteženo stablo pretrage.",
   "topics": [
    "Array",
    "Binary search tree",
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Breadth-first search",
    "Divide and conquer",
    "Recursion",
    "Tree rotation",
    "Tree traversal"
   ],
   "structures": [
    "Array",
    "Balanced tree",
    "Binary tree",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "get",
    "? operator",
    "Rc and RefCell",
    "Slice",
    "split_at",
    "split_first and split_last",
    "take",
    "Vec::remove",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Divide and conquer",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(log n)",
   "solutions": [
    "Dodavanje i rotacije",
    "Red isečaka",
    "Oblik gomile",
    "Rekurzija"
   ],
   "lang": "rust"
  },
  {
   "number": 109,
   "title": "Convert Sorted List to Binary Search Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/",
   "page": "problems/leetcode_0109_sorted_list_to_bst/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: povezane liste su retke, a za uređene podatke koji se menjaju postoji BTreeMap",
   "summary": "Od uređene povezane liste napravi uravnoteženo stablo pretrage.",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Divide and conquer",
    "Recursion",
    "Slow and fast pointers",
    "Tree rotation",
    "Tree traversal"
   ],
   "structures": [
    "Balanced tree",
    "Binary tree",
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "leading_zeros and ilog2",
    "Lifetimes",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Rc and RefCell",
    "Slice",
    "split_at",
    "split_first and split_last",
    "take",
    "while let",
    "with_capacity"
   ],
   "best": "Prepis u niz",
   "chosen": [
    "Divide and conquer",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Prepis u niz",
    "Spori i brzi pokazivač",
    "Lanac pa rotacije",
    "Redom kroz listu"
   ],
   "lang": "rust"
  },
  {
   "number": 110,
   "title": "Balanced Binary Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/balanced-binary-tree/",
   "page": "problems/leetcode_0110_balanced_tree/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Proveri da li se kod svakog čvora visine levog i desnog podstabla razlikuju najviše za jedan.",
   "topics": [
    "Balanced tree",
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Level-order traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "borrow and borrow_mut",
    "clone",
    "enumerate",
    "if let",
    "let else",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "rev"
   ],
   "best": "Od dece ka roditelju",
   "chosen": [
    "Bottom-up tree recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Od vrha naniže",
    "Spisak po nivoima, unazad",
    "Od dece ka roditelju"
   ],
   "lang": "rust"
  },
  {
   "number": 111,
   "title": "Minimum Depth of Binary Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/minimum-depth-of-binary-tree/",
   "page": "problems/leetcode_0111_min_depth/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Nađi broj čvorova na najkraćem putu od korena do lista binarnog stabla.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Pruning",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "i32::MIN and i32::MAX",
    "let else",
    "match",
    "mem::swap",
    "push and pop",
    "Rc and RefCell",
    "Vec::drain"
   ],
   "best": "Nivo po nivo",
   "chosen": [
    "Breadth-first search",
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija",
    "Silazak sa granicom",
    "Nivo po nivo"
   ],
   "lang": "rust"
  },
  {
   "number": 112,
   "title": "Path Sum",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/path-sum/",
   "page": "problems/leetcode_0112_path_sum/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: podatak koji se uz čvor nosi naniže je na kartici stablo već pokriven zadatkom 98, a pitanje o tačnom zbiru do lista se retko sreće",
   "summary": "Proveri da li neki put od korena do lista ima tačno traženi zbir vrednosti.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Morris traversal",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "extend",
    "flat_map",
    "is_some_and and is_none_or",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija naniže",
   "chosen": [
    "Recursion",
    "Root-to-leaf path"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Zbirovi od listova",
    "Stek sa ostatkom",
    "Morisov obilazak",
    "Rekurzija naniže"
   ],
   "lang": "rust"
  },
  {
   "number": 113,
   "title": "Path Sum II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/path-sum-ii/",
   "page": "problems/leetcode_0113_path_sum_2/index.html",
   "date": "2026-12-13",
   "card": "stablo",
   "summary": "Vrati sve puteve od korena do lista na kojima je zbir vrednosti tačno traženi broj.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Depth-first search",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "get",
    "if let",
    "join and concat",
    "push and pop",
    "Rc and RefCell",
    "Slice",
    "swap and reverse",
    "while let"
   ],
   "best": "Vraćanje unazad",
   "chosen": [
    "Backtracking",
    "Root-to-leaf path"
   ],
   "time": "O(n + h · K)",
   "space": "O(h)",
   "solutions": [
    "Kopija puta",
    "Veze ka roditelju",
    "Stek sa dubinom",
    "Vraćanje unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 114,
   "title": "Flatten Binary Tree to Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/",
   "page": "problems/leetcode_0114_flatten_tree/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: redosled po dubini se u programu dobija obilaskom (kartica stablo), bez prevezivanja i uništavanja samog stabla",
   "summary": "Preveži binarno stablo na mestu u listu: desne veze idu redom čvor, levo, desno, a leve su prazne.",
   "topics": [
    "Binary tree",
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "Depth-first search",
    "In-place modification",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "let else",
    "Option::replace",
    "Rc and RefCell",
    "take",
    "while let",
    "windows"
   ],
   "best": "Premeštanje podstabla",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Spisak čvorova",
    "Stek",
    "Obilazak od kraja",
    "Premeštanje podstabla"
   ],
   "lang": "rust"
  },
  {
   "number": 115,
   "title": "Distinct Subsequences",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/distinct-subsequences/",
   "page": "problems/leetcode_0115_distinct_subsequences/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: broj načina da se brisanjem dobije reč ne traži se u stvarnim programima",
   "summary": "Na koliko načina se iz prve reči mogu obrisati slova tako da ostane druga.",
   "topics": [
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Dynamic programming",
    "Memoization",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "get",
    "let else",
    "Lifetimes",
    "rev",
    "split_first and split_last",
    "wrapping_add"
   ],
   "best": "Samo mesta tog slova",
   "chosen": [
    "Direct addressing",
    "Dynamic programming",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(m)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Jedan red tabele",
    "Samo mesta tog slova"
   ],
   "lang": "rust"
  },
  {
   "number": 116,
   "title": "Populating Next Right Pointers in Each Node",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/",
   "page": "problems/leetcode_0116_next_right_pointers/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: savršeno stablo se u programima čuva kao niz, pa se sused na nivou dobija računom",
   "summary": "U savršenom binarnom stablu upiši svakom čvoru vezu ka desnom susedu na istom nivou.",
   "topics": [
    "Binary tree",
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Divide and conquer",
    "In-place modification",
    "Level-order traversal",
    "Next pointers on a level",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Linked list",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "let else",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Gornji nivo kao lista",
   "chosen": [
    "Level-order traversal",
    "Next pointers on a level"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Pretraga u širinu",
    "Šav između podstabala",
    "Rekurzija od roditelja",
    "Gornji nivo kao lista"
   ],
   "lang": "rust"
  },
  {
   "number": 117,
   "title": "Populating Next Right Pointers in Each Node II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/",
   "page": "problems/leetcode_0117_next_right_pointers_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: program koji čita nivoe uzima ih kao nizove (kartica stablo, levels), a stalna veza ka susedu treba tek pri pisanju sopstvene baze",
   "summary": "U binarnom stablu bilo kog oblika upiši svakom čvoru vezu ka prvom čvoru desno na istom nivou.",
   "topics": [
    "Binary tree",
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "Breadth-first search",
    "Depth-first search",
    "In-place modification",
    "Level-order traversal",
    "Next pointers on a level",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "extend",
    "match",
    "mem::replace",
    "mem::swap",
    "Option::replace",
    "Rc and RefCell",
    "Vec::drain",
    "while let",
    "windows"
   ],
   "best": "Lista dece koja raste",
   "chosen": [
    "Appending to a list tail",
    "Next pointers on a level"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Nivoi u nizovima",
    "Poslednji na svakoj dubini",
    "Rekurzija sa traženjem",
    "Lista dece koja raste"
   ],
   "lang": "rust"
  },
  {
   "number": 118,
   "title": "Pascal's Triangle",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/pascals-triangle/",
   "page": "problems/leetcode_0118_pascals_triangle/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: sabiranje dva suseda iz reda iznad je gotovo rešenje samo za ovaj trougao",
   "summary": "Napravi prvih n redova Paskalovog trougla, gde je svaki broj zbir dva iznad njega.",
   "topics": [
    "Array",
    "Binomial coefficients",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "extend",
    "fold",
    "windows",
    "with_capacity"
   ],
   "best": "Iz reda iznad",
   "chosen": [
    "Dynamic programming"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Formula za svako polje",
    "Množenje niz red",
    "Iz reda iznad"
   ],
   "lang": "rust"
  },
  {
   "number": 119,
   "title": "Pascal's Triangle II",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/pascals-triangle-ii/",
   "page": "problems/leetcode_0119_pascals_triangle_2/index.html",
   "date": "2026-12-13",
   "card": "samo vežba: red binomnih koeficijenata je kratka formula, a u programima se retko traži ceo",
   "summary": "Vrati samo red Paskalovog trougla sa datim indeksom, bez čuvanja ostalih redova.",
   "topics": [
    "Array",
    "Binomial coefficients",
    "Factorial",
    "Math"
   ],
   "techniques": [
    "Dynamic programming",
    "In-place modification",
    "Rolling array",
    "Symmetry"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "rev",
    "swap_remove"
   ],
   "best": "Pola reda i ogledalo",
   "chosen": [
    "Rolling array",
    "Symmetry"
   ],
   "time": "O(k)",
   "space": "O(1)",
   "solutions": [
    "Ceo trougao",
    "Jedan red otpozadi",
    "Faktorijeli",
    "Pola reda i ogledalo"
   ],
   "lang": "rust"
  },
  {
   "number": 120,
   "title": "Triangle",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/triangle/",
   "page": "problems/leetcode_0120_triangle/index.html",
   "date": "2026-12-13",
   "card": "najjeftiniji-put",
   "summary": "Najmanji zbir brojeva na putu od vrha trougla do dna, ako se silazi samo na susedna polja.",
   "topics": [
    "Array",
    "Grid traversal",
    "Recursion"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "In-place modification",
    "Memoization",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "let else",
    "push and pop",
    "rev",
    "Slice",
    "split_at_mut",
    "split_first and split_last",
    "windows",
    "zip"
   ],
   "best": "Odozdo naviše, jedan red",
   "chosen": [
    "Dynamic programming",
    "Rolling array"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "Odozgo naniže, u ulazu",
    "Odozdo naviše, jedan red"
   ],
   "lang": "rust"
  },
  {
   "number": 121,
   "title": "Best Time to Buy and Sell Stock",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
   "page": "problems/leetcode_0121_best_time_stock/index.html",
   "date": "2026-12-17",
   "card": "najveci-rast",
   "summary": "Najveća razlika kasnije i ranije cene: jedna kupovina, pa jedna prodaja.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Divide and conquer",
    "Dynamic programming",
    "Kadane's algorithm",
    "Prefix maxima"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "Slice",
    "Slice patterns",
    "split_at",
    "windows"
   ],
   "best": "Najniža cena do sada",
   "chosen": [
    "Prefix maxima"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Podeli pa vladaj",
    "Kadane nad promenama",
    "Najniža cena do sada"
   ],
   "lang": "rust"
  },
  {
   "number": 122,
   "title": "Best Time to Buy and Sell Stock II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/",
   "page": "problems/leetcode_0122_best_time_stock_2/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: kad je budućnost poznata, zbir rasta je račun, a ne odluka koja se sreće u programu",
   "summary": "Najveća ukupna zarada uz neograničen broj trgovina, sa najviše jednom akcijom u ruci.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Greedy",
    "Recursion",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "let else",
    "match",
    "Slice",
    "split_first and split_last",
    "sum and product",
    "windows"
   ],
   "best": "Zbir dnevnih rasta",
   "chosen": [
    "Greedy"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dolina pa vrh",
    "Dva stanja: drži, ne drži",
    "Zbir dnevnih rasta"
   ],
   "lang": "rust"
  },
  {
   "number": 123,
   "title": "Best Time to Buy and Sell Stock III",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/",
   "page": "problems/leetcode_0123_best_time_stock_3/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: tačno dve trgovine sa poznatom budućnošću se ne sreću u programu",
   "summary": "Najveća ukupna zarada sa najviše dve trgovine koje se ne preklapaju.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Forward and backward passes",
    "Prefix maxima",
    "Rolling array",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "const",
    "i32::MIN and i32::MAX",
    "rev",
    "split_at"
   ],
   "best": "Četiri stanja",
   "chosen": [
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaka granica",
    "Sleva i zdesna",
    "Tabela po broju trgovina",
    "Četiri stanja"
   ],
   "lang": "rust"
  },
  {
   "number": 124,
   "title": "Binary Tree Maximum Path Sum",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
   "page": "problems/leetcode_0124_max_path_sum/index.html",
   "date": "2026-12-17",
   "card": "stablo",
   "summary": "Nađi najveći zbir vrednosti na nekom putu u binarnom stablu; put ne mora da prolazi kroz koren.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Brute force",
    "Depth-first search",
    "Level-order traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "enumerate",
    "i32::MIN and i32::MAX",
    "let else",
    "&mut Option",
    "Rc and RefCell",
    "rev"
   ],
   "best": "Rekurzija od dece ka roditelju",
   "chosen": [
    "Bottom-up tree recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Svaki čvor kao vrh",
    "Rekurzija od dece ka roditelju",
    "Po nivoima, pa otpozadi"
   ],
   "lang": "rust"
  },
  {
   "number": 125,
   "title": "Valid Palindrome",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-palindrome/",
   "page": "problems/leetcode_0125_valid_palindrome/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: provera palindroma se u stvarnim programima ne sreće, a čišćenje teksta od znakova koji se ne računaju je jedan red sa filter",
   "summary": "Proveri da li je tekst palindrom kad se zadrže samo slova i cifre, bez obzira na veličinu slova.",
   "topics": [
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Branchless search",
    "Direct addressing",
    "In-place modification",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "const",
    "is_ascii_alphanumeric",
    "rev",
    "split_at",
    "to_ascii_lowercase and eq_ignore_ascii_case"
   ],
   "best": "Zbijanje u mestu",
   "chosen": [
    "In-place modification",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Očišćena kopija",
    "Lenji niz sa dva kraja",
    "Dva pokazivača",
    "Zbijanje u mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 126,
   "title": "Word Ladder II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/word-ladder-ii/",
   "page": "problems/leetcode_0126_word_ladder_2/index.html",
   "date": "2026-12-17",
   "card": "najmanje-koraka",
   "summary": "Svi najkraći nizovi reči od početne do ciljne, kad se u svakom koraku menja jedno slovo, a svaka nova reč mora da bude u rečniku.",
   "topics": [
    "Graph",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bidirectional BFS",
    "Breadth-first search",
    "Depth-first search",
    "Iterative deepening"
   ],
   "structures": [
    "Graph",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "clone",
    "const",
    "entry",
    "let else",
    "mem::swap"
   ],
   "best": "Dvosmerna pretraga, pa obilazak grana",
   "chosen": [
    "Bidirectional BFS",
    "Depth-first search"
   ],
   "time": "O(m² · n + K)",
   "space": "O(m · n)",
   "solutions": [
    "Pretraga u dubinu sa granicom koja raste",
    "Pretraga u širinu nad celim nizovima",
    "Pretraga u širinu sa svim roditeljima",
    "Dvosmerna pretraga, pa obilazak grana"
   ],
   "lang": "rust"
  },
  {
   "number": 127,
   "title": "Word Ladder",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/word-ladder/",
   "page": "problems/leetcode_0127_word_ladder/index.html",
   "date": "2026-12-17",
   "card": "najmanje-koraka",
   "summary": "Najmanji broj reči u nizu od početne do ciljne, kad se u svakom koraku menja jedno slovo, a svaka nova reč mora da bude u rečniku.",
   "topics": [
    "Graph",
    "Strings"
   ],
   "techniques": [
    "Bidirectional BFS",
    "Breadth-first search",
    "Canonical form",
    "Pattern buckets"
   ],
   "structures": [
    "Graph",
    "HashMap",
    "HashSet",
    "VecDeque"
   ],
   "rust": [
    "Bit shifts",
    "entry",
    "Hasher and BuildHasherDefault",
    "let else",
    "mem::swap",
    "or_default",
    "swap_remove",
    "zip"
   ],
   "best": "Dvosmerna pretraga u širinu",
   "chosen": [
    "Bidirectional BFS"
   ],
   "time": "O(m² · n)",
   "space": "O(n)",
   "solutions": [
    "Poređenje sa svim neposećenim",
    "Zamena svakog slova sa a–z",
    "Kante po obrascu h*t",
    "Dvosmerna pretraga u širinu"
   ],
   "lang": "rust"
  },
  {
   "number": 128,
   "title": "Longest Consecutive Sequence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-consecutive-sequence/",
   "page": "problems/leetcode_0128_longest_consecutive/index.html",
   "date": "2026-12-17",
   "card": "najduzi-deo",
   "summary": "Dužina najdužeg niza uzastopnih vrednosti x, x + 1, ... iz neuređenog niza, u vremenu O(n).",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Radix sort",
    "Sorting",
    "Union-Find"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Union-Find"
   ],
   "rust": [
    "abs_diff",
    "entry",
    "let else",
    "mem::swap",
    "with_capacity"
   ],
   "best": "Sortiranje po bajtovima",
   "chosen": [
    "Radix sort"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Sortiranje",
    "Sortiranje po bajtovima",
    "Skup i početci",
    "Dužine na krajevima",
    "Disjunktni skupovi"
   ],
   "lang": "rust"
  },
  {
   "number": 129,
   "title": "Sum Root to Leaf Numbers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sum-root-to-leaf-numbers/",
   "page": "problems/leetcode_0129_sum_root_to_leaf/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: podatak koji se nosi naniže do lista je na kartici stablo već pokriven zadacima 98 i 113, a brojevi sastavljeni od cifara na putu se u stvarnim programima ne sreću",
   "summary": "Saberi brojeve koje čitaju putevi od korena do svakog lista, gde je svaki čvor jedna cifra.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Digit by digit",
    "Morris traversal",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "extend",
    "i64::from",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija naniže",
   "chosen": [
    "Digit by digit",
    "Root-to-leaf path"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Od listova, sa težinom",
    "Stek sa brojem",
    "Morisov obilazak",
    "Rekurzija naniže"
   ],
   "lang": "rust"
  },
  {
   "number": 130,
   "title": "Surrounded Regions",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/surrounded-regions/",
   "page": "problems/leetcode_0130_surrounded_regions/index.html",
   "date": "2026-12-17",
   "card": "povezane-oblasti",
   "summary": "Sve oblasti O koje ne dodiruju ivicu table postaju X; tabla se menja na mestu.",
   "topics": [
    "Grid traversal"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Flood fill",
    "In-place modification",
    "Union-Find"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Union-Find",
    "VecDeque"
   ],
   "rust": [
    "get",
    "is_some_and and is_none_or",
    "while let",
    "wrapping_add"
   ],
   "best": "Od ivice u dubinu",
   "chosen": [
    "Depth-first search",
    "Flood fill"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Ponovljeni prolazi",
    "Od ivice u dubinu",
    "Od ivice u širinu",
    "Disjunktni skupovi"
   ],
   "lang": "rust"
  },
  {
   "number": 131,
   "title": "Palindrome Partitioning",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/palindrome-partitioning/",
   "page": "problems/leetcode_0131_palindrome_partitioning/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: deljenje teksta na palindrome se u stvarnim programima ne traži",
   "summary": "Nabroj sve podele teksta na delove koji su palindromi.",
   "topics": [
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Dynamic programming",
    "Memoization",
    "Pruning"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Lifetimes",
    "mem::take"
   ],
   "best": "Vraćanje unazad",
   "chosen": [
    "Backtracking"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(n)",
   "solutions": [
    "Maske rezova",
    "Vraćanje unazad",
    "Tabela palindroma",
    "Podele sufiksa"
   ],
   "lang": "rust"
  },
  {
   "number": 132,
   "title": "Palindrome Partitioning II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/palindrome-partitioning-ii/",
   "page": "problems/leetcode_0132_palindrome_partitioning_2/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: najmanje rezova na palindrome nema primenu van zagonetki",
   "summary": "Najmanji broj rezova tako da je svaki deo teksta palindrom.",
   "topics": [
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Breadth-first search",
    "Dynamic programming",
    "Expand around center",
    "Recursion"
   ],
   "structures": [
    "Matrix",
    "String",
    "VecDeque"
   ],
   "rust": [
    "as_bytes",
    "Slice",
    "while let"
   ],
   "best": "Širenje iz centra",
   "chosen": [
    "Dynamic programming",
    "Expand around center"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija",
    "Tabela palindroma",
    "Pretraga u širinu",
    "Širenje iz centra"
   ],
   "lang": "rust"
  },
  {
   "number": 133,
   "title": "Clone Graph",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/clone-graph/",
   "page": "problems/leetcode_0133_clone_graph/index.html",
   "date": "2026-12-17",
   "card": "kopija-sa-vezama",
   "summary": "Napravi duboku kopiju povezanog neusmerenog grafa.",
   "topics": [
    "Graph"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Direct addressing",
    "Old-to-new map",
    "Recursion"
   ],
   "structures": [
    "Graph",
    "HashMap",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "entry",
    "? operator",
    "Rc and RefCell",
    "with_capacity"
   ],
   "best": "Dva prolaza, niz",
   "chosen": [
    "Old-to-new map"
   ],
   "time": "O(n + e)",
   "space": "O(n)",
   "solutions": [
    "U dubinu, sa mapom",
    "U širinu, sa mapom",
    "Dva prolaza, niz"
   ],
   "lang": "rust"
  },
  {
   "number": 134,
   "title": "Gas Station",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/gas-station/",
   "page": "problems/leetcode_0134_gas_station/index.html",
   "date": "2026-12-17",
   "card": "najnize-stanje",
   "summary": "Sa koje stanice na kružnom putu, sa praznim rezervoarom, može da se obiđe ceo krug?",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Greedy",
    "Prefix sums",
    "Simulation",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chain",
    "enumerate",
    "Loop labels",
    "zip"
   ],
   "best": "Najniža tačka",
   "chosen": [
    "Greedy",
    "Prefix sums"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Najniža tačka",
    "Dva kraja",
    "Pohlepno, ispočetka"
   ],
   "lang": "rust"
  },
  {
   "number": 135,
   "title": "Candy",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/candy/",
   "page": "problems/leetcode_0135_candy/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: raspodela u kojoj bolji sused dobija više je zagonetka; sama tehnika dva prolaza je opisana na stranici pojma",
   "summary": "Najmanje bombona, tako da dete sa većom ocenom od suseda dobije više od njega.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Greedy",
    "Simulation",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "match",
    "Ordering",
    "rev",
    "sort_unstable_by_key",
    "sum and product",
    "windows"
   ],
   "best": "Usponi i padovi",
   "chosen": [
    "Greedy"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Popravljaj dok ima greške",
    "Po oceni, od najniže",
    "Dva prolaza",
    "Usponi i padovi"
   ],
   "lang": "rust"
  },
  {
   "number": 136,
   "title": "Single Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/single-number/",
   "page": "problems/leetcode_0136_single_number/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: XOR trik važi samo kad se svi ostali javljaju tačno dvaput",
   "summary": "Svaki broj se javlja dvaput osim jednog; nađi njega bez dodatne memorije.",
   "topics": [
    "Array",
    "Bit manipulation"
   ],
   "techniques": [
    "Brute force",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "chunks_exact",
    "fold",
    "with_capacity"
   ],
   "best": "XOR svih brojeva",
   "chosen": [
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Sortiranje",
    "Skup bez para",
    "XOR svih brojeva"
   ],
   "lang": "rust"
  },
  {
   "number": 137,
   "title": "Single Number II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/single-number-ii/",
   "page": "problems/leetcode_0137_single_number_2/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: oblik „svi triput, jedan jednom“ se u stvarnim podacima ne javlja",
   "summary": "Svaki broj se javlja triput osim jednog; nađi njega bez dodatne memorije.",
   "topics": [
    "Array",
    "Bit manipulation"
   ],
   "techniques": [
    "Counting",
    "Counting bits by position",
    "Finite automaton",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "chunks_exact",
    "entry",
    "or_default"
   ],
   "best": "Brojač u dva bita",
   "chosen": [
    "Counting bits by position",
    "Finite automaton"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Prebrojavanje u mapi",
    "Sortiranje",
    "Brojanje bitova po mestu",
    "Brojač u dva bita"
   ],
   "lang": "rust"
  },
  {
   "number": 138,
   "title": "Copy List with Random Pointer",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/copy-list-with-random-pointer/",
   "page": "problems/leetcode_0138_copy_random_list/index.html",
   "date": "2026-12-17",
   "card": "kopija-sa-vezama",
   "summary": "Napravi duboku kopiju liste u kojoj čvor ima i vezu ka bilo kom čvoru iste liste.",
   "topics": [
    "Graph",
    "Linked list"
   ],
   "techniques": [
    "Binary search",
    "Depth-first search",
    "In-place modification",
    "Interleaved copies",
    "Old-to-new map",
    "Recursion",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Linked list",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "partition_point",
    "Rc and RefCell",
    "take",
    "Weak"
   ],
   "best": "Preplitanje",
   "chosen": [
    "Interleaved copies"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Mapa adresa",
    "Rekurzija",
    "Uređene adrese",
    "Preplitanje"
   ],
   "lang": "rust"
  },
  {
   "number": 139,
   "title": "Word Break",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/word-break/",
   "page": "problems/leetcode_0139_word_break/index.html",
   "date": "2026-12-17",
   "card": "rastavljanje-na-reci",
   "summary": "Da li se tekst bez razmaka može iseći na reči iz rečnika.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "DP over prefixes",
    "Dynamic programming",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "HashSet",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "if let",
    "is_some_and and is_none_or",
    "Slice",
    "strip_prefix",
    "with_capacity"
   ],
   "best": "Trie i DP unapred",
   "chosen": [
    "DP over prefixes"
   ],
   "time": "O(D + n · L)",
   "space": "O(D + n)",
   "solutions": [
    "Gruba sila",
    "Rekurzija sa pamćenjem",
    "DP nad prefiksima",
    "Trie i DP unapred"
   ],
   "lang": "rust"
  },
  {
   "number": 140,
   "title": "Word Break II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/word-break-ii/",
   "page": "problems/leetcode_0140_word_break_2/index.html",
   "date": "2026-12-17",
   "card": "rastavljanje-na-reci",
   "summary": "Sve rečenice koje nastaju kad se tekst bez razmaka iseče na reči iz rečnika.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "DP over prefixes",
    "Memoization",
    "Pruning"
   ],
   "structures": [
    "HashSet",
    "String",
    "Vec"
   ],
   "rust": [
    "join and concat",
    "Lifetimes",
    "push and pop",
    "Slice",
    "with_capacity"
   ],
   "best": "Odsecanje slepih ulica",
   "chosen": [
    "Backtracking",
    "DP over prefixes",
    "Pruning"
   ],
   "time": "O(n · (L + r))",
   "space": "O(n)",
   "solutions": [
    "Vraćanje unazad",
    "Pamćenje rečenica",
    "Odsecanje slepih ulica",
    "DP nad prefiksima sa vezama"
   ],
   "lang": "rust"
  },
  {
   "number": 141,
   "title": "Linked List Cycle",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/linked-list-cycle/",
   "page": "problems/leetcode_0141_linked_list_cycle/index.html",
   "date": "2026-12-17",
   "card": "krug-u-lancu",
   "summary": "Da li povezana lista ima krug, bez dodatne memorije.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Slow and fast pointers"
   ],
   "structures": [
    "HashSet",
    "Linked list"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "const",
    "let else",
    "match guards",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Spori i brzi pokazivač",
   "chosen": [
    "Slow and fast pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skup adresa",
    "Granica koraka",
    "Spori i brzi pokazivač",
    "Brentov postupak"
   ],
   "lang": "rust"
  },
  {
   "number": 142,
   "title": "Linked List Cycle II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/linked-list-cycle-ii/",
   "page": "problems/leetcode_0142_linked_list_cycle_2/index.html",
   "date": "2026-12-17",
   "card": "krug-u-lancu",
   "summary": "Nađi čvor u kom počinje krug povezane liste, bez dodatne memorije.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Brute force",
    "Slow and fast pointers"
   ],
   "structures": [
    "HashSet",
    "Linked list"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "matches!",
    "? operator",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Spori i brzi pokazivač",
   "chosen": [
    "Slow and fast pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Provera unazad",
    "Skup adresa",
    "Spori i brzi pokazivač",
    "Brentov postupak"
   ],
   "lang": "rust"
  },
  {
   "number": 143,
   "title": "Reorder List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reorder-list/",
   "page": "problems/leetcode_0143_reorder_list/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: u nizu je to petlja sa dva indeksa; povezane liste se u Rustu retko prave ručno",
   "summary": "Preuredi listu naizmenično sa početka i sa kraja, premeštanjem čvorova.",
   "topics": [
    "Interleaving",
    "Linked list"
   ],
   "techniques": [
    "In-place modification",
    "Reversing a linked list",
    "Two pointers"
   ],
   "structures": [
    "Linked list",
    "VecDeque"
   ],
   "rust": [
    "as_mut and as_ref",
    "is_some_and and is_none_or",
    "let else",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "take",
    "while let"
   ],
   "best": "Preseci, obrni, isprepleti",
   "chosen": [
    "Reversing a linked list",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Red sa dva kraja",
    "Premeštanje poslednjeg",
    "Preseci, obrni, isprepleti"
   ],
   "lang": "rust"
  },
  {
   "number": 144,
   "title": "Binary Tree Preorder Traversal",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/binary-tree-preorder-traversal/",
   "page": "problems/leetcode_0144_preorder_traversal/index.html",
   "date": "2026-12-17",
   "card": "stablo",
   "summary": "Vrati vrednosti binarnog stabla redom: čvor, levo podstablo, desno podstablo.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "Morris traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Sopstveni stek",
   "chosen": [
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Rekurzija",
    "Sopstveni stek",
    "Morisov obilazak"
   ],
   "lang": "rust"
  },
  {
   "number": 145,
   "title": "Binary Tree Postorder Traversal",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/binary-tree-postorder-traversal/",
   "page": "problems/leetcode_0145_postorder_traversal/index.html",
   "date": "2026-12-17",
   "card": "stablo",
   "summary": "Vrati vrednosti binarnog stabla redom: levo podstablo, desno podstablo, čvor.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Morris traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "swap and reverse",
    "while let"
   ],
   "best": "Obrnut preorder",
   "chosen": [
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Rekurzija",
    "Obrnut preorder",
    "Stek sa oznakom",
    "Morisov obilazak"
   ],
   "lang": "rust"
  },
  {
   "number": 146,
   "title": "LRU Cache",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/lru-cache/",
   "page": "problems/leetcode_0146_lru_cache/index.html",
   "date": "2026-12-17",
   "card": "lru-kes",
   "summary": "Keš ograničene veličine koji izbacuje najdavnije korišćen ključ, sa get i put u O(1).",
   "topics": [
    "Hash table",
    "LRU cache"
   ],
   "techniques": [
    "Dummy head node",
    "Lazy deletion"
   ],
   "structures": [
    "Balanced tree",
    "Doubly linked list",
    "HashMap",
    "Linked list",
    "LRU cache",
    "VecDeque"
   ],
   "rust": [
    "impl and methods",
    "let else",
    "retain",
    "rposition",
    "Vec::remove"
   ],
   "best": "HashMap + lista u nizu",
   "chosen": [
    "Dummy head node"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Jedan Vec",
    "Oznake vremena u BTreeMap",
    "VecDeque, lenjo brisanje",
    "HashMap + lista u nizu"
   ],
   "lang": "rust"
  },
  {
   "number": 147,
   "title": "Insertion Sort List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/insertion-sort-list/",
   "page": "problems/leetcode_0147_insertion_sort_list/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: u programu se sortira niz bibliotekom (sort je već prilagodljiv na skoro uređen ulaz); umetanje u povezanu listu se ne sreće",
   "summary": "Uredi povezanu listu rastuće, sortiranjem umetanjem.",
   "topics": [
    "Linked list",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Insertion sort",
    "Sorting"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "is_some_and and is_none_or",
    "&mut Option",
    "Option::insert",
    "partition_point",
    "push and pop",
    "take",
    "Vec::insert",
    "while let"
   ],
   "best": "Od poslednjeg mesta",
   "chosen": [
    "Insertion sort"
   ],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Vrednosti u niz",
    "Umetanje u niz",
    "Od početka",
    "Od poslednjeg mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 148,
   "title": "Sort List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sort-list/",
   "page": "problems/leetcode_0148_sort_list/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: u programu se sortira niz bibliotekom (sort, sort_unstable); povezana lista koja mora da se sortira se ne sreće",
   "summary": "Uredi povezanu listu u O(n log n), po mogućstvu sa O(1) dodatne memorije.",
   "topics": [
    "Linked list",
    "Sorting"
   ],
   "techniques": [
    "Appending to a list tail",
    "Binary representation",
    "Divide and conquer",
    "Merge sort",
    "Merging sorted arrays",
    "Recursion",
    "Sorting"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "const",
    "mem::replace",
    "&mut Option",
    "Option::insert",
    "take",
    "while let"
   ],
   "best": "Binarni brojač",
   "chosen": [
    "Binary representation",
    "Merge sort"
   ],
   "time": "O(n log n)",
   "space": "O(1)",
   "solutions": [
    "Vrednosti u niz",
    "Odozgo, rekurzijom",
    "Odozdo, prolaz po prolaz",
    "Binarni brojač"
   ],
   "lang": "rust"
  },
  {
   "number": 149,
   "title": "Max Points on a Line",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/max-points-on-a-line/",
   "page": "problems/leetcode_0149_max_points_on_line/index.html",
   "date": "2026-12-17",
   "card": "grupisanje",
   "summary": "Najveći broj tačaka u ravni koje leže na jednoj pravoj.",
   "topics": [
    "Hash table",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Canonical form",
    "Cross product",
    "Greatest common divisor",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "Hasher and BuildHasherDefault",
    "Ordering",
    "trailing_zeros and count_ones",
    "unsigned_abs"
   ],
   "best": "Uređivanje smerova po uglu",
   "chosen": [
    "Canonical form",
    "Sorting"
   ],
   "time": "O(n² log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređivanje smerova po uglu",
    "Skraćen smer u HashMap"
   ],
   "lang": "rust"
  },
  {
   "number": 150,
   "title": "Evaluate Reverse Polish Notation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
   "page": "problems/leetcode_0150_evaluate_rpn/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: korisnik formulu piše u običnom zapisu sa zagradama, pa je stvaran problem prevođenje tog zapisa (gotov parser izraza ili rastavljanje po gramatici); gotov niz u obrnutoj poljskoj notaciji se van kalkulatora i bajtkoda retko sreće",
   "summary": "Izračunaj izraz zapisan u obrnutoj poljskoj notaciji, gde operator stoji iza svoja dva operanda.",
   "topics": [
    "Math",
    "Reverse Polish notation"
   ],
   "techniques": [
    "Brute force",
    "Recursion",
    "Recursive descent parsing"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "enum",
    "impl Fn",
    "match",
    "matches!",
    "parse",
    "push and pop",
    "Slice patterns",
    "Vec::drain",
    "with_capacity"
   ],
   "best": "Stek brojeva",
   "chosen": [],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Stek brojeva",
    "Rekurzija od kraja",
    "Sažimanje u mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 151,
   "title": "Reverse Words in a String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reverse-words-in-a-string/",
   "page": "problems/leetcode_0151_reverse_words/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: biblioteka rešava u jednom redu (split_whitespace, rev, join)",
   "summary": "Reči teksta obrnutim redom, sa po jednim razmakom između.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "In-place modification",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "join and concat",
    "rev",
    "split_whitespace",
    "String::from_utf8",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Čitanje od kraja",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Podeli, obrni, spoji",
    "Svaka reč na početak",
    "Čitanje od kraja",
    "Obrni sve, pa svaku reč"
   ],
   "lang": "rust"
  },
  {
   "number": 152,
   "title": "Maximum Product Subarray",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-product-subarray/",
   "page": "problems/leetcode_0152_max_product_subarray/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: proizvod uzastopnih celih brojeva sa znakom se u stvarnim podacima ne traži; za zbir postoji najveci-rast",
   "summary": "Nađi neprekidan deo niza sa najvećim proizvodom, uz negativne brojeve i nule.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Forward and backward passes",
    "Kadane's algorithm",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "i32::MIN and i32::MAX",
    "rev",
    "Slice",
    "zip"
   ],
   "best": "Od početka i od kraja",
   "chosen": [
    "Forward and backward passes"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Najveći i najmanji",
    "Od početka i od kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 153,
   "title": "Find Minimum in Rotated Sorted Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
   "page": "problems/leetcode_0153_find_min_rotated/index.html",
   "date": "2026-12-17",
   "card": "opseg-u-uredjenom",
   "summary": "Nađi najmanji broj u rastućem nizu različitih brojeva koji je zarotiran, u vremenu O(log n).",
   "topics": [
    "Array",
    "Binary search",
    "Rotated array"
   ],
   "techniques": [
    "Binary search",
    "Divide and conquer",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "get",
    "partition_point",
    "Slice",
    "split_at"
   ],
   "best": "Granica",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Polovine",
    "Poređenje sa poslednjim",
    "Granica"
   ],
   "lang": "rust"
  },
  {
   "number": 154,
   "title": "Find Minimum in Rotated Sorted Array II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/",
   "page": "problems/leetcode_0154_find_min_rotated_2/index.html",
   "date": "2026-12-17",
   "card": "opseg-u-uredjenom",
   "summary": "Nađi najmanji broj u zarotiranom neopadajućem nizu u kom brojevi smeju da se ponavljaju.",
   "topics": [
    "Array",
    "Binary search",
    "Rotated array"
   ],
   "techniques": [
    "Binary search",
    "Divide and conquer",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chunks_exact",
    "fold",
    "get",
    "Ordering",
    "partition_point",
    "rposition",
    "Slice",
    "split_at"
   ],
   "best": "Bez kraja",
   "chosen": [
    "Binary search"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Polovine",
    "Poređenje sa poslednjim",
    "Bez kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 155,
   "title": "Min Stack",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/min-stack/",
   "page": "problems/leetcode_0155_min_stack/index.html",
   "date": "2026-12-17",
   "card": "najnize-stanje",
   "summary": "Stek sa push, pop, top i getMin, gde je svaka naredba O(1).",
   "topics": [
    "Stack"
   ],
   "techniques": [
    "Brute force",
    "Difference from minimum",
    "Prefix maxima"
   ],
   "structures": [
    "Balanced tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "Default",
    "entry",
    "i64::from",
    "impl and methods",
    "let else",
    "push and pop"
   ],
   "best": "Par (vrednost, minimum)",
   "chosen": [
    "Prefix maxima"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Prolaz za minimum",
    "BTreeMap sa brojačima",
    "Par (vrednost, minimum)",
    "Razlika od minimuma"
   ],
   "lang": "rust"
  },
  {
   "number": 156,
   "title": "Binary Tree Upside Down",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-upside-down/",
   "page": "problems/leetcode_0156_upside_down_tree/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: stablo oblika leve grane sa desnim listovima i ovo prevezivanje se u stvarnim podacima ne sreću",
   "summary": "Okreni naopako stablo čiji su desni čvorovi listovi sa levim bratom (premium zadatak).",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "In-place modification",
    "Recursion",
    "Reversing a linked list"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "let else",
    "Rc and RefCell",
    "rev",
    "take",
    "while let",
    "windows"
   ],
   "best": "Obrtanje u hodu",
   "chosen": [
    "In-place modification",
    "Reversing a linked list"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Niz leve grane",
    "Obrtanje u hodu"
   ],
   "lang": "rust"
  },
  {
   "number": 157,
   "title": "Read N Characters Given Read4",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/read-n-characters-given-read4/",
   "page": "problems/leetcode_0157_read_n_chars_read4/index.html",
   "date": "2026-12-17",
   "card": "citanje-u-delovima",
   "summary": "Od komada po 4 znaka sastavi tačno n znakova fajla. Premium zadatak.",
   "topics": [
    "Chunked reading"
   ],
   "techniques": [
    "Simulation"
   ],
   "structures": [
    "Array",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "extend",
    "impl Fn",
    "try_from"
   ],
   "best": "Pravo u buf, bafer samo za kraj",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Pročitaj ceo fajl",
    "Bafer od 4, pa kopija",
    "Pravo u buf, bafer samo za kraj"
   ],
   "lang": "rust"
  },
  {
   "number": 158,
   "title": "Read N Characters Given read4 II - Call Multiple Times",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/read-n-characters-given-read4-ii-call-multiple-times/",
   "page": "problems/leetcode_0158_read_n_chars_read4_2/index.html",
   "date": "2026-12-17",
   "card": "citanje-u-delovima",
   "summary": "Čitanje po n znakova iz izvora koji daje po 4, više puta zaredom, bez gubljenja ostatka. Premium zadatak.",
   "topics": [
    "Chunked reading"
   ],
   "techniques": [
    "Simulation"
   ],
   "structures": [
    "Array",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "copy_from_slice",
    "impl and methods",
    "impl Fn",
    "try_from"
   ],
   "best": "Ostatak, pa pravo u buf",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Ceo fajl pri prvom pozivu",
    "VecDeque znak po znak",
    "Bafer od 4 u strukturi",
    "Ostatak, pa pravo u buf"
   ],
   "lang": "rust"
  },
  {
   "number": 159,
   "title": "Longest Substring with At Most Two Distinct Characters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-substring-with-at-most-two-distinct-characters/",
   "page": "problems/leetcode_0159_longest_two_distinct/index.html",
   "date": "2026-12-17",
   "card": "najduzi-deo",
   "summary": "Nađi dužinu najduže podniske sa najviše dva različita znaka (premium).",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Grouping consecutive runs",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "HashMap"
   ],
   "rust": [
    "as_bytes",
    "entry",
    "enumerate"
   ],
   "best": "Dva znaka i poslednji niz",
   "chosen": [
    "Grouping consecutive runs",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Klizni prozor, HashMap",
    "Klizni prozor, tabela brojača",
    "Dva znaka i poslednji niz"
   ],
   "lang": "rust"
  },
  {
   "number": 160,
   "title": "Intersection of Two Linked Lists",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/intersection-of-two-linked-lists/",
   "page": "problems/leetcode_0160_intersection_lists/index.html",
   "date": "2026-12-17",
   "card": "stablo",
   "summary": "Nađi čvor od kog dve povezane liste dele zajednički rep.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Brute force",
    "Length alignment",
    "Slow and fast pointers",
    "Two pointers"
   ],
   "structures": [
    "HashSet",
    "Linked list"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "matches!",
    "match guards",
    "? operator",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Prelazak na drugu listu",
   "chosen": [
    "Length alignment",
    "Two pointers"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Skup adresa",
    "Izjednačavanje dužina",
    "Prelazak na drugu listu",
    "Krug i Flojd"
   ],
   "lang": "rust"
  },
  {
   "number": 161,
   "title": "One Edit Distance",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/one-edit-distance/",
   "page": "problems/leetcode_0161_one_edit_distance/index.html",
   "date": "2026-12-17",
   "card": "slican-tekst",
   "summary": "Da li se jedan tekst dobija od drugog tačno jednim umetanjem, brisanjem ili zamenom?",
   "topics": [
    "Edit distance",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Forward and backward passes",
    "Rolling array"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "chain",
    "match guards",
    "mem::swap",
    "position",
    "rev",
    "Slice",
    "take_while",
    "zip"
   ],
   "best": "Prva razlika",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Tabela izmena",
    "Svako mesto",
    "Početak i kraj",
    "Prva razlika"
   ],
   "lang": "rust"
  },
  {
   "number": 162,
   "title": "Find Peak Element",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-peak-element/",
   "page": "problems/leetcode_0162_find_peak_element/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: bilo koji lokalni vrh retko treba, a najveći daje iter().max()",
   "summary": "Nađi indeks bilo kog elementa većeg od oba suseda, u vremenu O(log n).",
   "topics": [
    "Array",
    "Binary search"
   ],
   "techniques": [
    "Binary search"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "max_by_key",
    "position",
    "windows"
   ],
   "best": "Polovljenje po nagibu",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Prvi pad",
    "Najveći element",
    "Polovljenje po nagibu"
   ],
   "lang": "rust"
  },
  {
   "number": 163,
   "title": "Missing Ranges",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/missing-ranges/",
   "page": "problems/leetcode_0163_missing_ranges/index.html",
   "date": "2026-12-17",
   "card": "spajanje-opsega",
   "summary": "Opsezi vrednosti između lower i upper kojih nema u uređenom nizu.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Divide and conquer",
    "Pruning",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "binary_search",
    "chain",
    "i64::from",
    "Slice"
   ],
   "best": "Jedan prolaz sa čuvarem",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaka vrednost",
    "Jedan prolaz sa čuvarem",
    "Podeli pa vladaj"
   ],
   "lang": "rust"
  },
  {
   "number": 164,
   "title": "Maximum Gap",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-gap/",
   "page": "problems/leetcode_0164_maximum_gap/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: u stvarnom programu su podaci ili već uređeni, pa je najveći razmak jedan prolaz kroz windows(2), ili se urede sa sort_unstable",
   "summary": "Najveća razlika susednih brojeva posle uređivanja, u vremenu O(n).",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Pigeonhole principle",
    "Radix sort",
    "Sorting",
    "Value buckets"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "fold",
    "mem::swap",
    "windows"
   ],
   "best": "Kante po vrednosti",
   "chosen": [
    "Pigeonhole principle",
    "Value buckets"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Najbliži veći",
    "Sortiranje i susedi",
    "Sortiranje po bajtovima",
    "Kante po vrednosti"
   ],
   "lang": "rust"
  },
  {
   "number": 165,
   "title": "Compare Version Numbers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/compare-version-numbers/",
   "page": "problems/leetcode_0165_compare_version/index.html",
   "date": "2026-12-17",
   "card": "poredjenje-verzija",
   "summary": "Uporedi dve verzije oblika 1.02.3 revizija po revizija.",
   "topics": [
    "Lexicographic order",
    "Strings"
   ],
   "techniques": [
    "Digit by digit",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "Ordering",
    "parse",
    "split",
    "trim"
   ],
   "best": "Cifra po cifra",
   "chosen": [
    "Digit by digit",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Vektori brojeva",
    "Dva iteratora",
    "Poređenje teksta",
    "Cifra po cifra"
   ],
   "lang": "rust"
  },
  {
   "number": 166,
   "title": "Fraction to Recurring Decimal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/fraction-to-recurring-decimal/",
   "page": "problems/leetcode_0166_fraction_to_decimal/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: decimalni zapis sa periodom se ne sreće van zagonetki",
   "summary": "Zapiši razlomak decimalno, a deo koji se ponavlja stavi u zagrade.",
   "topics": [
    "Hash table",
    "Math",
    "Strings"
   ],
   "techniques": [
    "Greatest common divisor",
    "Long division",
    "Slow and fast pointers"
   ],
   "structures": [
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "char::from",
    "i64::from",
    "position",
    "trailing_zeros and count_ones",
    "unsigned_abs"
   ],
   "best": "Dvojke i petice u imeniocu",
   "chosen": [
    "Greatest common divisor",
    "Long division"
   ],
   "time": "O(L)",
   "space": "O(1)",
   "solutions": [
    "Spisak ostataka",
    "HashMap ostatak → mesto",
    "Spori i brzi pokazivač",
    "Dvojke i petice u imeniocu"
   ],
   "lang": "rust"
  },
  {
   "number": 167,
   "title": "Two Sum II - Input Array Is Sorted",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
   "page": "problems/leetcode_0167_two_sum_sorted/index.html",
   "date": "2026-12-17",
   "card": "uparivanje-po-kljucu",
   "summary": "U uređenom nizu nađi mesta (od 1) dva broja čiji je zbir target, uz O(1) dodatne memorije.",
   "topics": [
    "Array",
    "Binary search"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Complement lookup",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "binary_search",
    "entry",
    "match",
    "Ordering",
    "Slice"
   ],
   "best": "Dva pokazivača",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Polovljenje za svaki broj",
    "HashMap viđenih",
    "Dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 168,
   "title": "Excel Sheet Column Title",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/excel-sheet-column-title/",
   "page": "problems/leetcode_0168_excel_column_title/index.html",
   "date": "2026-12-17",
   "card": "samo vežba: pet redova koda, bez izbora metode",
   "summary": "Naziv kolone u tabeli (A, Z, AA, ...) za dati redni broj.",
   "topics": [
    "Bijective numeration",
    "Math",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Digit by digit",
    "Simulation"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "String::from_utf8",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Oduzmi jedan",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Brojanje od A",
    "Prvo dužina",
    "Oduzmi jedan"
   ],
   "lang": "rust"
  },
  {
   "number": 169,
   "title": "Majority Element",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/majority-element/",
   "page": "problems/leetcode_0169_majority_element/index.html",
   "date": "2026-12-17",
   "card": "grupisanje",
   "summary": "Nađi vrednost koja zauzima više od pola niza.",
   "topics": [
    "Array",
    "Bit manipulation",
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Boyer-Moore voting",
    "Brute force",
    "Counting",
    "Counting bits by position",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "entry",
    "or_default",
    "with_capacity"
   ],
   "best": "Bojer-Murovo glasanje",
   "chosen": [
    "Boyer-Moore voting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "HashMap sa brojačima",
    "Sortiranje, pa sredina",
    "Glasanje po bitovima",
    "Bojer-Murovo glasanje"
   ],
   "lang": "rust"
  },
  {
   "number": 170,
   "title": "Two Sum III - Data structure design",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/two-sum-iii-data-structure-design/",
   "page": "problems/leetcode_0170_two_sum_3/index.html",
   "date": "2026-12-17",
   "card": "uparivanje-po-kljucu",
   "summary": "Struktura sa add(broj) i find(zbir): da li dva dodata broja daju zadati zbir.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Direct addressing",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "Default",
    "entry",
    "impl and methods",
    "let else",
    "partition_point",
    "try_from",
    "Vec::insert"
   ],
   "best": "Svi zbirovi unapred",
   "chosen": [
    "Complement lookup",
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(n + R)",
   "solutions": [
    "Svi parovi",
    "Uređen niz",
    "Mapa broj → koliko puta",
    "Svi zbirovi unapred"
   ],
   "lang": "rust"
  },
  {
   "number": 171,
   "title": "Excel Sheet Column Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/excel-sheet-column-number/",
   "page": "problems/leetcode_0171_excel_sheet_column_number/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: jedan red koda (puta 26, plus slovo), bez izbora metode; biblioteke za tabele to već imaju",
   "summary": "Redni broj kolone u tabeli za dati naziv (A, Z, AA, ...).",
   "topics": [
    "Bijective numeration",
    "Math",
    "Strings"
   ],
   "techniques": [
    "Digit by digit"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "i64::from",
    "rev"
   ],
   "best": "Sleva, puta 26",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sleva, puta 26",
    "Zbir po težinama"
   ],
   "lang": "rust"
  },
  {
   "number": 172,
   "title": "Factorial Trailing Zeroes",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/factorial-trailing-zeroes/",
   "page": "problems/leetcode_0172_factorial_trailing_zeroes/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: teorija brojeva u tri reda, ne sreće se van matematike",
   "summary": "Koliko nula ima na kraju broja n!, bez računanja samog n!.",
   "topics": [
    "Factorial",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Carry propagation",
    "Legendre's formula",
    "Long multiplication"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "step_by",
    "take_while"
   ],
   "best": "Uzastopno deljenje sa 5",
   "chosen": [
    "Legendre's formula"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Ceo proizvod",
    "Petice broj po broj",
    "Uzastopno deljenje sa 5"
   ],
   "lang": "rust"
  },
  {
   "number": 173,
   "title": "Binary Search Tree Iterator",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-search-tree-iterator/",
   "page": "problems/leetcode_0173_bst_iterator/index.html",
   "date": "2026-12-19",
   "card": "stablo",
   "summary": "Iterator nad stablom pretrage: next vraća vrednosti redom po veličini, po jednu, a između poziva pamti što manje.",
   "topics": [
    "Binary search tree",
    "Stack"
   ],
   "techniques": [
    "Morris traversal",
    "Recursion",
    "Tree successor",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "Drop",
    "impl and methods",
    "impl Iterator",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Levi put na steku",
   "chosen": [
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Sve unapred",
    "Levi put na steku",
    "Morisove niti",
    "Svaki put od korena"
   ],
   "lang": "rust"
  },
  {
   "number": 174,
   "title": "Dungeon Game",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/dungeon-game/",
   "page": "problems/leetcode_0174_dungeon_game/index.html",
   "date": "2026-12-19",
   "card": "najnize-stanje",
   "summary": "Najmanje početno zdravlje sa kojim se kroz mrežu stiže do cilja, a da nigde ne padne ispod 1.",
   "topics": [
    "Dynamic programming",
    "Grid traversal"
   ],
   "techniques": [
    "Backward DP",
    "Binary search",
    "Pareto front",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "fold",
    "i32::MIN and i32::MAX",
    "mem::take",
    "retain",
    "rev",
    "Reverse",
    "zip"
   ],
   "best": "Unazad od cilja",
   "chosen": [
    "Backward DP",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Unapred, svi dobri parovi",
    "Polovljenje po odgovoru",
    "Unazad od cilja"
   ],
   "lang": "rust"
  },
  {
   "number": 175,
   "title": "Combine Two Tables",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/combine-two-tables/",
   "page": "problems/leetcode_0175_combine_two_tables/index.html",
   "date": "2026-12-19",
   "card": "uparivanje-po-kljucu",
   "summary": "Ime i adresa svake osobe iz dve tabele, i kad adrese nema. Običan JOIN takve osobe ćutke izgubi.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "NULL in SQL",
    "Subquery",
    "Table join"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "LEFT JOIN",
   "chosen": [
    "NULL in SQL",
    "Table join"
   ],
   "time": "O(m + n)",
   "space": "O(m)",
   "solutions": [
    "LEFT JOIN",
    "Podupit po redu",
    "UNION ALL dve gomile"
   ],
   "lang": "sql"
  },
  {
   "number": 176,
   "title": "Second Highest Salary",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/second-highest-salary/",
   "page": "problems/leetcode_0176_second_highest_salary/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: poseban slučaj N = 2 iz zadatka 177, a u programu je to jedan MAX ispod drugog",
   "summary": "Druga najveća različita plata, ili NULL kad je nema. Drugi red nije isto što i druga plata.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Ranking",
    "Sorting",
    "Subquery",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "MAX ispod MAX",
   "chosen": [
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Subquery"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "MAX ispod MAX",
    "DISTINCT i OFFSET",
    "DENSE_RANK"
   ],
   "lang": "sql"
  },
  {
   "number": 177,
   "title": "Nth Highest Salary",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/nth-highest-salary/",
   "page": "problems/leetcode_0177_nth_highest_salary/index.html",
   "date": "2026-12-19",
   "card": "najveci-k",
   "summary": "N-ta najveća različita plata, gde N stiže kao parametar funkcije, ili NULL kad toliko plata nema.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Counting",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Ranking",
    "Sorting",
    "Subquery",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "DISTINCT i OFFSET",
   "chosen": [
    "NULL in SQL",
    "Sorting",
    "Subquery"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "DISTINCT i OFFSET",
    "DENSE_RANK",
    "Prebrojavanje većih"
   ],
   "lang": "sql"
  },
  {
   "number": 178,
   "title": "Rank Scores",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rank-scores/",
   "page": "problems/leetcode_0178_rank_scores/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: rang je gotova funkcija baze (DENSE_RANK), a u programu je to brojanje promena posle sortiranja",
   "summary": "Svakoj oceni dodeli rang od najveće; jednake ocene dele rang, a posle njih nema preskakanja.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "GROUP BY and aggregates",
    "Ranking",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "DENSE_RANK",
   "chosen": [
    "Ranking",
    "Window function"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "DENSE_RANK",
    "Podupit po redu",
    "Spoj sa različitim ocenama"
   ],
   "lang": "sql"
  },
  {
   "number": 179,
   "title": "Largest Number",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/largest-number/",
   "page": "problems/leetcode_0179_largest_number/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: nadovezivanje brojeva u najveći zapis je zagonetka; opšta pouka o ključu je na strani Sortiranje po spoju",
   "summary": "Poređaj brojeve tako da spojeni daju najveći mogući zapis.",
   "topics": [
    "Array",
    "Lexicographic order",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Sorting by concatenation"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "format!",
    "join and concat",
    "Ordering",
    "Reverse",
    "sort_by"
   ],
   "best": "Ključ: ponovljene cifre",
   "chosen": [
    "Sorting by concatenation"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Svi redosledi",
    "Spoj kao tekst",
    "Spoj kao broj",
    "Ključ: ponovljene cifre"
   ],
   "lang": "rust"
  },
  {
   "number": 180,
   "title": "Consecutive Numbers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/consecutive-numbers/",
   "page": "problems/leetcode_0180_consecutive_numbers/index.html",
   "date": "2026-12-19",
   "card": "najduzi-deo",
   "summary": "Nađi brojeve koji u dnevniku stoje bar tri reda zaredom, gledano po id-u.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Adjacent rows",
    "GROUP BY and aggregates",
    "Grouping consecutive runs",
    "Self join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "LEAD",
   "chosen": [
    "Adjacent rows",
    "Window function"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Trostruki spoj po id-u",
    "LEAD",
    "Ostrva: razlika dva redna broja"
   ],
   "lang": "sql"
  },
  {
   "number": 181,
   "title": "Employees Earning More Than Their Managers",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/employees-earning-more-than-their-managers/",
   "page": "problems/leetcode_0181_employees_earning_more_than_their_managers/index.html",
   "date": "2026-12-19",
   "card": "uparivanje-po-kljucu",
   "summary": "Ko zarađuje više od svog šefa, kad je i šef red iste tabele. Dve uloge, jedna tabela.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "NULL in SQL",
    "Self join",
    "Subquery",
    "Table join"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "Samospajanje",
   "chosen": [
    "Self join",
    "Table join"
   ],
   "time": "O(n log n)",
   "space": "O(1)",
   "solutions": [
    "Samospajanje",
    "Podupit po redu"
   ],
   "lang": "sql"
  },
  {
   "number": 182,
   "title": "Duplicate Emails",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/duplicate-emails/",
   "page": "problems/leetcode_0182_duplicate_emails/index.html",
   "date": "2026-12-19",
   "card": "bez-duplikata",
   "summary": "Koje se adrese javljaju više od jednom. Duplikat nije osobina reda, nego cele grupe.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Counting",
    "GROUP BY and aggregates",
    "Self join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "GROUP BY i HAVING",
   "chosen": [
    "Counting",
    "GROUP BY and aggregates"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "GROUP BY i HAVING",
    "Samospajanje",
    "ROW_NUMBER"
   ],
   "lang": "sql"
  },
  {
   "number": 183,
   "title": "Customers Who Never Order",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/customers-who-never-order/",
   "page": "problems/leetcode_0183_customers_who_never_order/index.html",
   "date": "2026-12-19",
   "card": "uparivanje-po-kljucu",
   "summary": "Kupci bez ijedne narudžbine. Odsustvo se nigde ne zapisuje, pa se do njega dolazi oduzimanjem.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "NULL in SQL",
    "Subquery",
    "Table join"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "NOT IN bez NULL-a",
   "chosen": [
    "NULL in SQL",
    "Subquery"
   ],
   "time": "O(m + n)",
   "space": "O(m)",
   "solutions": [
    "LEFT JOIN i IS NULL",
    "NOT EXISTS",
    "NOT IN bez NULL-a"
   ],
   "lang": "sql"
  },
  {
   "number": 184,
   "title": "Department Highest Salary",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/department-highest-salary/",
   "page": "problems/leetcode_0184_department_highest_salary/index.html",
   "date": "2026-12-19",
   "card": "prvih-k-po-grupi",
   "summary": "Svi zaposleni sa najvećom platom u svom odeljenju. GROUP BY daje broj, a za imena se mora nazad u tabelu.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "GROUP BY and aggregates",
    "Ranking",
    "Self join",
    "Sorting",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "GROUP BY i spoj",
   "chosen": [
    "GROUP BY and aggregates",
    "Subquery",
    "Table join"
   ],
   "time": "O(m + n)",
   "space": "O(m)",
   "solutions": [
    "GROUP BY i spoj",
    "RANK po odeljenju",
    "NOT EXISTS"
   ],
   "lang": "sql"
  },
  {
   "number": 185,
   "title": "Department Top Three Salaries",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/department-top-three-salaries/",
   "page": "problems/leetcode_0185_department_top_three_salaries/index.html",
   "date": "2026-12-19",
   "card": "prvih-k-po-grupi",
   "summary": "Zaposleni čija je plata među tri najveće različite u svom odeljenju. Broje se plate, a ne ljudi.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Counting",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Ranking",
    "Self join",
    "Sorting",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "DENSE_RANK",
   "chosen": [
    "Ranking",
    "Sorting",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "DENSE_RANK",
    "Prebrojavanje većih",
    "Treća plata kao prag"
   ],
   "lang": "sql"
  },
  {
   "number": 186,
   "title": "Reverse Words in a String II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reverse-words-in-a-string-ii/",
   "page": "problems/leetcode_0186_reverse_words_in_a_string_2/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: reči se u programu obrću sa split, rev i join, a zabrana drugog niza je pravilo zadatka",
   "summary": "Obrni redosled reči u nizu znakova, bez drugog niza.",
   "topics": [
    "Array",
    "Strings"
   ],
   "techniques": [
    "Auxiliary array",
    "Brute force",
    "In-place modification"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "position",
    "rotate_left and rotate_right",
    "Slice",
    "split",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Dva obrtanja",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Drugi niz",
    "Svaka reč na početak",
    "Dva obrtanja"
   ],
   "lang": "rust"
  },
  {
   "number": 187,
   "title": "Repeated DNA Sequences",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/repeated-dna-sequences/",
   "page": "problems/leetcode_0187_repeated_dna_sequences/index.html",
   "date": "2026-12-19",
   "card": "bez-duplikata",
   "summary": "Delovi dužine 10 koji se u DNK nizu javljaju više od jednom.",
   "topics": [
    "Bit manipulation",
    "Hash table",
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Direct addressing",
    "Hash table",
    "Sliding window",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "chunk_by",
    "entry",
    "or_default"
   ],
   "best": "Tabela sa dva bita po prozoru",
   "chosen": [
    "Bit packing",
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaki sa ranijima",
    "HashMap, tekst kao ključ",
    "Sortirani brojevi",
    "Tabela sa dva bita po prozoru"
   ],
   "lang": "rust"
  },
  {
   "number": 188,
   "title": "Best Time to Buy and Sell Stock IV",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/",
   "page": "problems/leetcode_0188_best_time_to_buy_and_sell_stock_4/index.html",
   "date": "2026-12-19",
   "card": "najveci-rast",
   "summary": "Najveća zarada na poznatim cenama sa najviše k kupovina i prodaja.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Binary search",
    "Lagrangian relaxation",
    "Monotonic stack",
    "Quickselect",
    "State machine DP"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "extend",
    "fold",
    "i32::MIN and i32::MAX",
    "peekable",
    "push and pop",
    "with_capacity",
    "zip"
   ],
   "best": "Doline i vrhovi",
   "chosen": [
    "Monotonic stack",
    "Quickselect"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Stanja po broju trgovina",
    "Kazna po trgovini",
    "Doline i vrhovi"
   ],
   "lang": "rust"
  },
  {
   "number": 189,
   "title": "Rotate Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rotate-array/",
   "page": "problems/leetcode_0189_rotate_array/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: isečci već imaju rotate_right, a za stalno pomeranje postoji VecDeque",
   "summary": "Pomeri niz za k mesta udesno, ukrug i u mestu.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Auxiliary array",
    "Cycle and stride",
    "Cyclic sort",
    "Greatest common divisor",
    "In-place modification"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "copy_within",
    "mem::swap",
    "rotate_left and rotate_right",
    "Slice",
    "split_at_mut",
    "swap and reverse"
   ],
   "best": "Gotova metoda rotate_right",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rep na stranu",
    "Krugovi zamena",
    "Tri obrtanja",
    "Zamena blokova",
    "Gotova metoda rotate_right"
   ],
   "lang": "rust"
  },
  {
   "number": 190,
   "title": "Reverse Bits",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/reverse-bits/",
   "page": "problems/leetcode_0190_reverse_bits/index.html",
   "date": "2026-12-19",
   "card": "samo vežba: u programu se zove gotova metoda reverse_bits, a ona je ovaj isti postupak",
   "summary": "Obrni redosled 32 bita broja: najniži bit postaje najviši.",
   "topics": [
    "Binary representation",
    "Bit manipulation"
   ],
   "techniques": [
    "Digit by digit",
    "Direct addressing",
    "Divide and conquer",
    "Swapping bit groups"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "from_be_bytes and to_be_bytes",
    "rotate_left and rotate_right"
   ],
   "best": "Zamena blokova",
   "chosen": [
    "Divide and conquer",
    "Swapping bit groups"
   ],
   "time": "O(log w)",
   "space": "O(1)",
   "solutions": [
    "Bit po bit",
    "Tabela za bajt",
    "Zamena blokova"
   ],
   "lang": "rust"
  },
  {
   "number": 191,
   "title": "Number of 1 Bits",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/number-of-1-bits/",
   "page": "problems/leetcode_0191_number_of_1_bits/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: u programu se zove gotova metoda count_ones, a ona je ovaj isti postupak",
   "summary": "Prebroj jedinice u binarnom zapisu broja (Hamingova težina).",
   "topics": [
    "Binary representation",
    "Bit manipulation"
   ],
   "techniques": [
    "Clearing the lowest set bit",
    "Digit by digit",
    "Direct addressing",
    "Divide and conquer"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "from_be_bytes and to_be_bytes",
    "sum and product",
    "trailing_zeros and count_ones",
    "wrapping_add"
   ],
   "best": "Zbirovi u grupama",
   "chosen": [
    "Divide and conquer"
   ],
   "time": "O(log w)",
   "space": "O(1)",
   "solutions": [
    "Bit po bit",
    "Brisanje najnižeg bita",
    "Tabela za bajt",
    "Zbirovi u grupama"
   ],
   "lang": "rust"
  },
  {
   "number": 192,
   "title": "Word Frequency",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/word-frequency/",
   "page": "problems/leetcode_0192_word_frequency/index.html",
   "date": "2026-12-20",
   "card": "grupisanje",
   "summary": "Koliko se puta javlja svaka reč u fajlu. Iste reči treba dovesti na jedno mesto: brojačem ili uređivanjem.",
   "topics": [
    "Shell scripting",
    "Strings"
   ],
   "techniques": [
    "awk",
    "Brute force",
    "Counting",
    "Grouping consecutive runs",
    "Pipeline",
    "Sorting"
   ],
   "structures": [
    "HashMap"
   ],
   "rust": [],
   "best": "awk i brojači",
   "chosen": [
    "awk",
    "Counting"
   ],
   "time": "O(n + d log d)",
   "space": "O(d)",
   "solutions": [
    "awk i brojači",
    "Cevovod sort i uniq",
    "grep za svaku reč"
   ],
   "lang": "sh"
  },
  {
   "number": 193,
   "title": "Valid Phone Numbers",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-phone-numbers/",
   "page": "problems/leetcode_0193_valid_phone_numbers/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: provera oblika teksta je gotova u svakom jeziku (regularni izraz sa sidrima), a pravi brojevi telefona traže posebnu biblioteku",
   "summary": "Iz fajla ispiši redove koji su ceo telefonski broj u jednom od dva oblika. „Sadrži broj“ i „jeste broj“ su dva različita pitanja.",
   "topics": [
    "Shell scripting",
    "Strings"
   ],
   "techniques": [
    "awk",
    "Canonical form",
    "Finite automaton",
    "Regular expressions",
    "Wildcard matching"
   ],
   "structures": [
    "String"
   ],
   "rust": [],
   "best": "grep -E",
   "chosen": [
    "Finite automaton",
    "Regular expressions"
   ],
   "time": "O(n · L)",
   "space": "O(L)",
   "solutions": [
    "grep -E",
    "Oblik reda u awk-u",
    "Petlja i case"
   ],
   "lang": "sh"
  },
  {
   "number": 194,
   "title": "Transpose File",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/transpose-file/",
   "page": "problems/leetcode_0194_transpose_file/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: okretanje male tabele iz teksta je jedna awk komanda, a ne deo programa",
   "summary": "Okreni tabelu iz tekstualnog fajla. Prvi red izlaza čeka poslednji red ulaza, pa se nešto mora pamtiti ili čitati ponovo.",
   "topics": [
    "Shell scripting",
    "Strings"
   ],
   "techniques": [
    "awk",
    "Matrix transpose",
    "Pipeline",
    "Sorting"
   ],
   "structures": [
    "Array",
    "Matrix"
   ],
   "rust": [],
   "best": "awk i jedan niz",
   "chosen": [
    "awk",
    "Matrix transpose"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "awk i jedan niz",
    "cut i paste",
    "Trojke i sort"
   ],
   "lang": "sh"
  },
  {
   "number": 195,
   "title": "Tenth Line",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/tenth-line/",
   "page": "problems/leetcode_0195_tenth_line/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: u programu je to lines().nth(9), a u ljusci jedna naredba",
   "summary": "Ispiši samo deseti red fajla, a ništa kad ga nema. Preskakanje devet redova ne greši na kratkom fajlu, a „poslednji od prvih deset“ greši.",
   "topics": [
    "Shell scripting",
    "Strings"
   ],
   "techniques": [
    "Pipeline"
   ],
   "structures": [
    "String"
   ],
   "rust": [],
   "best": "sed koji staje na desetom",
   "chosen": [],
   "time": "O(k)",
   "space": "O(L)",
   "solutions": [
    "sed koji staje na desetom",
    "tail pa head",
    "mapfile"
   ],
   "lang": "sh"
  },
  {
   "number": 196,
   "title": "Delete Duplicate Emails",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/delete-duplicate-emails/",
   "page": "problems/leetcode_0196_delete_duplicate_emails/index.html",
   "date": "2026-12-20",
   "card": "bez-duplikata",
   "summary": "Obriši ponovljene adrese, a ostavi red sa najmanjim id-om. Odluka mora da bude gotova pre prvog brisanja.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Deleting rows",
    "GROUP BY and aggregates",
    "Self join",
    "Subquery",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "MIN(id) po grupi u izvedenoj tabeli",
   "chosen": [
    "Deleting rows",
    "GROUP BY and aggregates",
    "Subquery"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "MIN(id) po grupi u izvedenoj tabeli",
    "Samospajanje",
    "ROW_NUMBER"
   ],
   "lang": "sql"
  },
  {
   "number": 197,
   "title": "Rising Temperature",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/rising-temperature/",
   "page": "problems/leetcode_0197_rising_temperature/index.html",
   "date": "2026-12-20",
   "card": "uparivanje-po-kljucu",
   "summary": "Koji su dani bili topliji od jučerašnjeg. Juče je datum za jedan manji, a ne prethodni red ni prethodni id.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Adjacent rows",
    "Self join",
    "Window function"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "Samospajanje po datumu",
   "chosen": [
    "Self join"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Samospajanje po datumu",
    "LAG uz proveru datuma"
   ],
   "lang": "sql"
  },
  {
   "number": 198,
   "title": "House Robber",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/house-robber/",
   "page": "problems/leetcode_0198_house_robber/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: u programima se sukobljavaju termini različitog trajanja, a ne susedna mesta u nizu, i za njih treba sortiranje i pretraga kojih ovde nema",
   "summary": "Najveći zbir brojeva iz niza, a da nijedna dva izabrana nisu susedna.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Backward DP",
    "Brute force",
    "Divide and conquer",
    "DP over prefixes",
    "Memoization"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "if let",
    "match",
    "Slice",
    "Slice patterns",
    "split_at"
   ],
   "best": "Dva zbira",
   "chosen": [
    "DP over prefixes"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaki plan",
    "Rekurzija sa pamćenjem",
    "Polovine",
    "Dva zbira"
   ],
   "lang": "rust"
  },
  {
   "number": 199,
   "title": "Binary Tree Right Side View",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-right-side-view/",
   "page": "problems/leetcode_0199_binary_tree_right_side_view/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "Vrednosti čvorova koji se vide sa desne strane binarnog stabla: najdesniji na svakom nivou.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Level-order traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "let else",
    "mem::swap",
    "push and pop",
    "Rc and RefCell",
    "swap and reverse",
    "Vec::drain",
    "while let"
   ],
   "best": "Desno pre levog",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Nivo po nivo",
    "Desno pre levog",
    "Spajanje pogleda"
   ],
   "lang": "rust"
  },
  {
   "number": 200,
   "title": "Number of Islands",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/number-of-islands/",
   "page": "problems/leetcode_0200_number_of_islands/index.html",
   "date": "2026-12-20",
   "card": "povezane-oblasti",
   "summary": "Broj ostrva u mreži kopna i vode; ostrvo je kopno povezano gore, dole, levo i desno.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Depth-first search",
    "Flood fill",
    "Rolling array",
    "Union-Find"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Union-Find",
    "Vec"
   ],
   "rust": [
    "const",
    "enumerate",
    "fill",
    "mem::swap",
    "push and pop",
    "while let"
   ],
   "best": "Poplava",
   "chosen": [
    "Depth-first search",
    "Flood fill"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Poplava",
    "Spajanje skupova",
    "Red po red"
   ],
   "lang": "rust"
  },
  {
   "number": 201,
   "title": "Bitwise AND of Numbers Range",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/bitwise-and-of-numbers-range/",
   "page": "problems/leetcode_0201_bitwise_and_of_numbers_range/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: presek svih brojeva opsega se u programima ne računa; zajednički početak dve adrese je ista zamisao, ali za to postoje gotove biblioteke",
   "summary": "Nađi presek po bitovima svih brojeva od left do right.",
   "topics": [
    "Binary representation",
    "Bit manipulation"
   ],
   "techniques": [
    "Brute force",
    "Clearing the lowest set bit",
    "Digit by digit",
    "XOR"
   ],
   "structures": [
    "Bitmask"
   ],
   "rust": [
    "Bit shifts",
    "leading_zeros and ilog2"
   ],
   "best": "Najviša razlika",
   "chosen": [
    "XOR"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Broj po broj",
    "Pomeranje krajeva",
    "Brisanje najnižeg bita",
    "Najviša razlika"
   ],
   "lang": "rust"
  },
  {
   "number": 202,
   "title": "Happy Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/happy-number/",
   "page": "problems/leetcode_0202_happy_number/index.html",
   "date": "2026-12-20",
   "card": "krug-u-lancu",
   "summary": "Da li se stalnim sabiranjem kvadrata cifara stiže do 1 ili se vrti u krug?",
   "topics": [
    "Hash table",
    "Math"
   ],
   "techniques": [
    "Digit by digit",
    "Direct addressing",
    "Hash table",
    "Simulation",
    "Slow and fast pointers"
   ],
   "structures": [
    "Array",
    "HashSet"
   ],
   "rust": [
    "const"
   ],
   "best": "Mala tabela",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Skup viđenih",
    "Spori i brzi",
    "Poznat krug",
    "Mala tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 203,
   "title": "Remove Linked List Elements",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/remove-linked-list-elements/",
   "page": "problems/leetcode_0203_remove_linked_list_elements/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: povezane liste su retke, a za Vec je to gotova metoda retain",
   "summary": "Iz povezane liste izbaci svaki čvor sa zadatom vrednošću.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "Auxiliary array",
    "Dummy head node",
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "let else",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Option::insert",
    "rev",
    "take",
    "take_if",
    "while let"
   ],
   "best": "Mesto umesto čvora",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sakupi i napravi",
    "Rekurzija",
    "Čuvar na početku",
    "Mesto umesto čvora"
   ],
   "lang": "rust"
  },
  {
   "number": 204,
   "title": "Count Primes",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/count-primes/",
   "page": "problems/leetcode_0204_count_primes/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: prosti brojevi se u programima uzimaju iz gotove biblioteke ili gotove tabele, a retko treba svi do neke granice",
   "summary": "Koliko ima prostih brojeva strogo manjih od n?",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Sieve"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "const",
    "fill",
    "push and pop",
    "step_by",
    "take_while"
   ],
   "best": "Sito po blokovima",
   "chosen": [
    "Sieve"
   ],
   "time": "O(n log log n)",
   "space": "O(√n)",
   "solutions": [
    "Probno deljenje",
    "Sito",
    "Linearno sito",
    "Sito po blokovima"
   ],
   "lang": "rust"
  },
  {
   "number": 205,
   "title": "Isomorphic Strings",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/isomorphic-strings/",
   "page": "problems/leetcode_0205_isomorphic_strings/index.html",
   "date": "2026-12-20",
   "card": "uparivanje-po-kljucu",
   "summary": "Proveri da li se jedna reč može dobiti od druge zamenom slova jedan na jedan.",
   "topics": [
    "Bijection",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Canonical form",
    "Direct addressing"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "const",
    "enumerate",
    "zip"
   ],
   "best": "Zamene i zauzeta slova",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaki par mesta",
    "Kanonski oblik",
    "Poslednje mesto",
    "Zamene i zauzeta slova"
   ],
   "lang": "rust"
  },
  {
   "number": 206,
   "title": "Reverse Linked List",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/reverse-linked-list/",
   "page": "problems/leetcode_0206_reverse_linked_list/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: povezane liste su retke, a za Vec postoji gotova metoda reverse i čitanje unazad sa rev",
   "summary": "Obrni povezanu listu i vrati njen novi početak.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Auxiliary array",
    "In-place modification",
    "Recursion",
    "Reversing a linked list"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_deref_mut",
    "let else",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "rev",
    "take",
    "while let"
   ],
   "best": "Petlja",
   "chosen": [
    "In-place modification",
    "Reversing a linked list"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Preko niza",
    "Rekurzija",
    "Petlja"
   ],
   "lang": "rust"
  },
  {
   "number": 207,
   "title": "Course Schedule",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/course-schedule/",
   "page": "problems/leetcode_0207_course_schedule/index.html",
   "date": "2026-12-20",
   "card": "redosled-zavisnosti",
   "summary": "Mogu li se položiti svi predmeti kad neki moraju pre drugih; isto što i pitanje ima li krug u usmerenom grafu.",
   "topics": [
    "Depth-first search",
    "Graph",
    "Topological sort"
   ],
   "techniques": [
    "Depth-first search",
    "Kahn's algorithm",
    "Prefix sums",
    "Recursion",
    "Three-color DFS"
   ],
   "structures": [
    "Graph",
    "Stack",
    "Vec"
   ],
   "rust": [
    "const",
    "push and pop",
    "Slice",
    "while let"
   ],
   "best": "Tri boje",
   "chosen": [
    "Depth-first search",
    "Recursion",
    "Three-color DFS"
   ],
   "time": "O(n + e)",
   "space": "O(n + e)",
   "solutions": [
    "Traži sebe",
    "Tri boje",
    "Skidanje slobodnih"
   ],
   "lang": "rust"
  },
  {
   "number": 208,
   "title": "Implement Trie (Prefix Tree)",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/implement-trie-prefix-tree/",
   "page": "problems/leetcode_0208_implement_trie/index.html",
   "date": "2026-12-20",
   "card": "pretraga-po-prefiksu",
   "summary": "Struktura za reči sa naredbama insert, search (cela reč) i startsWith (počinje li neka reč ovako).",
   "topics": [
    "Strings",
    "Trie"
   ],
   "techniques": [
    "Direct addressing",
    "Hash table",
    "Trie"
   ],
   "structures": [
    "Balanced tree",
    "BTreeSet",
    "HashMap",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "Default",
    "entry",
    "get_or_insert_with",
    "impl and methods",
    "is_some_and and is_none_or",
    "match",
    "? operator",
    "Option<Box<T>>",
    "or_default"
   ],
   "best": "Stablo u jednom nizu",
   "chosen": [
    "Direct addressing",
    "Trie"
   ],
   "time": "O(L)",
   "space": "O(n · L)",
   "solutions": [
    "Mapa svih početaka",
    "Uređen skup reči",
    "Stablo sa mapom dece",
    "Stablo sa 26 mesta",
    "Stablo u jednom nizu"
   ],
   "lang": "rust"
  },
  {
   "number": 209,
   "title": "Minimum Size Subarray Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-size-subarray-sum/",
   "page": "problems/leetcode_0209_minimum_size_subarray_sum/index.html",
   "date": "2026-12-20",
   "card": "najduzi-deo",
   "summary": "Dužina najkraćeg neprekidnog dela pozitivnih brojeva čiji je zbir najmanje zadati cilj, ili 0.",
   "topics": [
    "Array",
    "Sliding window",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Prefix sums",
    "Sliding window"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "partition_point",
    "Slice",
    "sum and product",
    "with_capacity",
    "zip"
   ],
   "best": "Klizni prozor",
   "chosen": [
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Pogađanje dužine",
    "Prefiksni zbirovi",
    "Klizni prozor"
   ],
   "lang": "rust"
  },
  {
   "number": 210,
   "title": "Course Schedule II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/course-schedule-ii/",
   "page": "problems/leetcode_0210_course_schedule_2/index.html",
   "date": "2026-12-20",
   "card": "redosled-zavisnosti",
   "summary": "Redosled u kom se svi predmeti mogu položiti kad neki moraju pre drugih, ili prazan niz ako ga nema.",
   "topics": [
    "Depth-first search",
    "Graph",
    "Queue",
    "Topological sort"
   ],
   "techniques": [
    "Depth-first search",
    "Kahn's algorithm",
    "Prefix sums",
    "Repeated passes",
    "Three-color DFS"
   ],
   "structures": [
    "Graph",
    "Stack",
    "Vec"
   ],
   "rust": [
    "const",
    "extend",
    "push and pop",
    "swap and reverse",
    "while let",
    "with_capacity"
   ],
   "best": "Kanov algoritam",
   "chosen": [
    "Kahn's algorithm"
   ],
   "time": "O(n + e)",
   "space": "O(n + e)",
   "solutions": [
    "Prolaz po prolaz",
    "Obrnut završni red",
    "Kanov algoritam"
   ],
   "lang": "rust"
  },
  {
   "number": 211,
   "title": "Design Add and Search Words Data Structure",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
   "page": "problems/leetcode_0211_design_add_and_search_words/index.html",
   "date": "2026-12-20",
   "card": "pretraga-po-prefiksu",
   "summary": "Struktura za reči u kojoj pretraga prima i tačku, umesto bilo kog jednog slova.",
   "topics": [
    "Bit manipulation",
    "Strings",
    "Trie",
    "Wildcard matching"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Depth-first search",
    "Direct addressing",
    "Trie"
   ],
   "structures": [
    "Bitmask",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "chunks_exact",
    "Default",
    "enumerate",
    "impl and methods",
    "let else",
    "match",
    "Slice patterns",
    "zip"
   ],
   "best": "Skupovi za mesto i slovo",
   "chosen": [
    "Bitmask",
    "Direct addressing"
   ],
   "time": "O(n · L / 64)",
   "space": "O(n · L)",
   "solutions": [
    "Spisak po dužini",
    "Stablo slova sa grananjem",
    "Skupovi za mesto i slovo"
   ],
   "lang": "rust"
  },
  {
   "number": 212,
   "title": "Word Search II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/word-search-ii/",
   "page": "problems/leetcode_0212_word_search_2/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: spisak reči na tabli slova je igra (Boggle); mnogo reči u običnom tekstu je drugi problem, kartica tekst-u-tekstu",
   "summary": "Sve reči iz spiska koje mogu da se pročitaju po susednim poljima table, bez ponavljanja polja.",
   "topics": [
    "Grid traversal",
    "Recursion",
    "Strings",
    "Trie"
   ],
   "techniques": [
    "Backtracking",
    "Counting",
    "Depth-first search",
    "Hash table",
    "In-place modification",
    "Pruning",
    "Trie"
   ],
   "structures": [
    "HashMap",
    "Matrix",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "chunks",
    "flat_map",
    "get",
    "if let",
    "let else",
    "mem::take",
    "push and pop",
    "Slice patterns",
    "wrapping_add",
    "zip"
   ],
   "best": "Stablo koje se skraćuje",
   "chosen": [
    "Backtracking",
    "Depth-first search",
    "Pruning",
    "Trie"
   ],
   "time": "O(m · n · 3^L)",
   "space": "O(R · L)",
   "solutions": [
    "Reč po reč",
    "Mapa početaka",
    "Stablo slova",
    "Stablo koje se skraćuje"
   ],
   "lang": "rust"
  },
  {
   "number": 213,
   "title": "House Robber II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/house-robber-ii/",
   "page": "problems/leetcode_0213_house_robber_2/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: zabrana susednih mesta u krugu se u programima gotovo ne sreće, a kružni raspored termina zavisi od njihovog trajanja, što ovde ne postoji",
   "summary": "Najveći zbir brojeva postavljenih u krug, a da nijedna dva izabrana nisu susedna.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "DP over prefixes",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chain",
    "if let",
    "impl Iterator",
    "let else",
    "match",
    "Slice",
    "Slice patterns",
    "split_first and split_last"
   ],
   "best": "Jedan prolaz",
   "chosen": [
    "DP over prefixes",
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svi izbori",
    "Svi rezovi",
    "Dva reza",
    "Jedan prolaz"
   ],
   "lang": "rust"
  },
  {
   "number": 214,
   "title": "Shortest Palindrome",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/shortest-palindrome/",
   "page": "problems/leetcode_0214_shortest_palindrome/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: tekst se u programima ne dopunjava do palindroma, a KMP, koji ga rešava, za običnu pretragu teksta menja gotova funkcija",
   "summary": "Najkraći palindrom koji nastaje kad se ispred teksta dopišu slova.",
   "topics": [
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Knuth-Morris-Pratt",
    "Manacher's algorithm",
    "Rolling hash"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "extend",
    "rev",
    "Slice",
    "split_at",
    "String::from_utf8",
    "take",
    "with_capacity"
   ],
   "best": "Knut-Moris-Prat",
   "chosen": [
    "Knuth-Morris-Pratt"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Kotrljajući heš",
    "Manacherov algoritam",
    "Knut-Moris-Prat"
   ],
   "lang": "rust"
  },
  {
   "number": 215,
   "title": "Kth Largest Element in an Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/kth-largest-element-in-an-array/",
   "page": "problems/leetcode_0215_kth_largest_element_in_an_array/index.html",
   "date": "2026-12-20",
   "card": "najveci-k",
   "summary": "K-ti najveći element neuređenog niza, a da se po mogućstvu niz ne uređuje ceo.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Counting",
    "Dutch national flag",
    "In-place modification",
    "Quickselect",
    "Sorting"
   ],
   "structures": [
    "BinaryHeap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "const",
    "match",
    "Ordering",
    "Reverse",
    "split_at",
    "swap and reverse",
    "wrapping_add"
   ],
   "best": "Gotova metoda select_nth_unstable",
   "chosen": [
    "Quickselect"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uređivanje",
    "Gomila od k najvećih",
    "Podela oko pivota",
    "Brojanje vrednosti",
    "Gotova metoda select_nth_unstable"
   ],
   "lang": "rust"
  },
  {
   "number": 216,
   "title": "Combination Sum III",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/combination-sum-iii/",
   "page": "problems/leetcode_0216_combination_sum_3/index.html",
   "date": "2026-12-20",
   "card": "sve-kombinacije",
   "summary": "Svi izbori k različitih cifara od 1 do 9 čiji je zbir n.",
   "topics": [
    "Combinations",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Knapsack",
    "Pruning"
   ],
   "structures": [
    "Bitmask",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "extend",
    "push and pop",
    "split_at_mut",
    "sum and product",
    "trailing_zeros and count_ones"
   ],
   "best": "Vraćanje unazad",
   "chosen": [
    "Backtracking",
    "Pruning"
   ],
   "time": "O(k · K)",
   "space": "O(k)",
   "solutions": [
    "Sve maske",
    "Tabela po broju i zbiru",
    "Vraćanje unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 217,
   "title": "Contains Duplicate",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/contains-duplicate/",
   "page": "problems/leetcode_0217_contains_duplicate/index.html",
   "date": "2026-12-20",
   "card": "bez-duplikata",
   "summary": "Da li se neka vrednost u nizu javlja bar dva puta.",
   "topics": [
    "Array",
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Hash table",
    "Radix sort",
    "Sorting"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Hasher and BuildHasherDefault",
    "mem::swap",
    "Slice",
    "windows",
    "with_capacity"
   ],
   "best": "Skup sa množenjem",
   "chosen": [
    "Hash table"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Svi parovi",
    "Sortiranje",
    "Sortiranje po bajtovima",
    "Heš skup",
    "Skup sa množenjem"
   ],
   "lang": "rust"
  },
  {
   "number": 218,
   "title": "The Skyline Problem",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/the-skyline-problem/",
   "page": "problems/leetcode_0218_the_skyline_problem/index.html",
   "date": "2026-12-20",
   "card": "najvece-istovremeno",
   "summary": "Zajednički obris preklopljenih zgrada: tačke na kojima se najveća visina menja.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Brute force",
    "Divide and conquer",
    "Lazy deletion",
    "Merging sorted arrays",
    "Sweep line"
   ],
   "structures": [
    "BinaryHeap",
    "BTreeSet",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "chunk_by",
    "dedup",
    "flat_map",
    "is_some_and and is_none_or",
    "match",
    "peekable",
    "Slice patterns",
    "split_at",
    "while let"
   ],
   "best": "Linija sa gomilom",
   "chosen": [
    "Lazy deletion",
    "Sweep line"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila po ivicama",
    "Linija sa uređenim skupom",
    "Podeli pa vladaj",
    "Linija sa gomilom"
   ],
   "lang": "rust"
  },
  {
   "number": 219,
   "title": "Contains Duplicate II",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/contains-duplicate-ii/",
   "page": "problems/leetcode_0219_contains_duplicate_2/index.html",
   "date": "2026-12-20",
   "card": "bez-duplikata",
   "summary": "Da li se neka vrednost ponavlja na razdaljini od najviše k mesta.",
   "topics": [
    "Array",
    "Hash table",
    "Sliding window"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Hash table",
    "Sliding window",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Hasher and BuildHasherDefault",
    "i64::from",
    "is_some_and and is_none_or",
    "windows",
    "with_capacity",
    "zip"
   ],
   "best": "Poslednje mesto",
   "chosen": [
    "Hash table"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Sortiranje sa mestom",
    "Prozor kao skup",
    "Poslednje mesto"
   ],
   "lang": "rust"
  },
  {
   "number": 220,
   "title": "Contains Duplicate III",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/contains-duplicate-iii/",
   "page": "problems/leetcode_0220_contains_duplicate_3/index.html",
   "date": "2026-12-20",
   "card": "bez-duplikata",
   "summary": "Da li postoje dva mesta udaljena najviše k čije se vrednosti razlikuju najviše za t.",
   "topics": [
    "Array",
    "Hash table",
    "Sliding window"
   ],
   "techniques": [
    "Brute force",
    "Sliding window",
    "Value buckets"
   ],
   "structures": [
    "BTreeSet",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "any and all",
    "div_euclid",
    "Hasher and BuildHasherDefault",
    "is_some_and and is_none_or",
    "with_capacity"
   ],
   "best": "Kante",
   "chosen": [
    "Sliding window",
    "Value buckets"
   ],
   "time": "O(n)",
   "space": "O(k)",
   "solutions": [
    "Gruba sila",
    "Uređen prozor",
    "Kante"
   ],
   "lang": "rust"
  },
  {
   "number": 221,
   "title": "Maximal Square",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximal-square/",
   "page": "problems/leetcode_0221_maximal_square/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: najveći pun kvadrat u mreži se retko traži; povezane oblasti pokriva njihova kartica",
   "summary": "Površina najvećeg kvadrata od samih jedinica u mreži nula i jedinica.",
   "topics": [
    "Dynamic programming",
    "Matrix"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Doubling",
    "Dynamic programming",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "chunks",
    "fold",
    "get",
    "mem::swap",
    "zip"
   ],
   "best": "Redovi bitova",
   "chosen": [
    "Bit packing",
    "Doubling"
   ],
   "time": "O(m · n)",
   "space": "O(m · n / 64)",
   "solutions": [
    "Gruba sila",
    "Cela tabela",
    "Jedan red",
    "Redovi bitova"
   ],
   "lang": "rust"
  },
  {
   "number": 222,
   "title": "Count Complete Tree Nodes",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/count-complete-tree-nodes/",
   "page": "problems/leetcode_0222_count_complete_tree_nodes/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "Broj čvorova potpunog binarnog stabla, bez obilaska svih: u svakom čvoru je bar jedna strana puna.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Binary search",
    "Bottom-up tree recursion",
    "Complete binary tree",
    "Recursion"
   ],
   "structures": [
    "Binary representation",
    "Binary tree"
   ],
   "rust": [
    "Bit shifts",
    "borrow and borrow_mut",
    "let else",
    "match",
    "Rc and RefCell"
   ],
   "best": "Poređenje visina",
   "chosen": [
    "Complete binary tree",
    "Recursion"
   ],
   "time": "O(log² n)",
   "space": "O(log n)",
   "solutions": [
    "Obilazak svih",
    "Poređenje visina",
    "Binarna pretraga po mestima"
   ],
   "lang": "rust"
  },
  {
   "number": 223,
   "title": "Rectangle Area",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rectangle-area/",
   "page": "problems/leetcode_0223_rectangle_area/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: presek dva pravougaonika je jedna formula, i nema metode koja bi se birala; presek termina pokrivaju kartice o opsezima",
   "summary": "Površina koju zajedno pokrivaju dva pravougaonika sa stranama uporednim sa osama.",
   "topics": [
    "Intervals",
    "Math"
   ],
   "techniques": [
    "Coordinate compression",
    "Inclusion-exclusion"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "any and all",
    "Slice patterns",
    "windows"
   ],
   "best": "Presek dva intervala",
   "chosen": [
    "Inclusion-exclusion"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Presek dva intervala",
    "Polja između ivica"
   ],
   "lang": "rust"
  },
  {
   "number": 224,
   "title": "Basic Calculator",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/basic-calculator/",
   "page": "problems/leetcode_0224_basic_calculator/index.html",
   "date": "2026-12-20",
   "card": "izraz-iz-teksta",
   "summary": "Vrednost izraza zadatog tekstom, sa sabiranjem, oduzimanjem i zagradama.",
   "topics": [
    "Math",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Recursion",
    "Recursive descent parsing"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "i64::from",
    "match",
    "push and pop",
    "str::find",
    "while let"
   ],
   "best": "Stek znakova",
   "chosen": [],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Najdublja zagrada prvo",
    "Rekurzija",
    "Stek odloženih zbirova",
    "Stek znakova"
   ],
   "lang": "rust"
  },
  {
   "number": 225,
   "title": "Implement Stack using Queues",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/implement-stack-using-queues/",
   "page": "problems/leetcode_0225_implement_stack_using_queues/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: stek je u svakom jeziku gotov (u Rustu Vec), i nema razloga da se pravi od redova",
   "summary": "Stek sa push, pop, top i empty, napravljen od najviše dva reda.",
   "topics": [
    "Queue",
    "Stack"
   ],
   "techniques": [
    "Stack using a queue"
   ],
   "structures": [
    "Stack",
    "VecDeque"
   ],
   "rust": [
    "Default",
    "Drop",
    "enum",
    "impl and methods",
    "match",
    "mem::swap",
    "mem::take",
    "while let"
   ],
   "best": "Mali i veliki red",
   "chosen": [
    "Stack using a queue"
   ],
   "time": "O(√n)",
   "space": "O(n)",
   "solutions": [
    "Skupo skidanje",
    "Okretanje pri upisu",
    "Mali i veliki red",
    "Red u redu"
   ],
   "lang": "rust"
  },
  {
   "number": 226,
   "title": "Invert Binary Tree",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/invert-binary-tree/",
   "page": "problems/leetcode_0226_invert_binary_tree/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "Odraz binarnog stabla u ogledalu: u svakom čvoru se zamene levo i desno dete.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Depth-first search",
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "if let",
    "mem::swap",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Rekurzija",
    "Spisak čvorova",
    "Okrenuta kopija"
   ],
   "lang": "rust"
  },
  {
   "number": 227,
   "title": "Basic Calculator II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/basic-calculator-ii/",
   "page": "problems/leetcode_0227_basic_calculator_2/index.html",
   "date": "2026-12-20",
   "card": "izraz-iz-teksta",
   "summary": "Vrednost izraza zadatog tekstom, sa četiri operacije i prednošću množenja i deljenja.",
   "topics": [
    "Math",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Divide and conquer",
    "Recursion"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "chain",
    "fold",
    "i64::from",
    "is_some_and and is_none_or",
    "match",
    "matches!",
    "push and pop",
    "rposition",
    "Slice"
   ],
   "best": "Poslednji sabirak",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Podela po poslednjem",
    "Dva steka",
    "Poslednji sabirak"
   ],
   "lang": "rust"
  },
  {
   "number": 228,
   "title": "Summary Ranges",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/summary-ranges/",
   "page": "problems/leetcode_0228_summary_ranges/index.html",
   "date": "2026-12-20",
   "card": "najduzi-deo",
   "summary": "Uređen niz različitih brojeva zapisati najkraćim spiskom opsega a->b koji pokrivaju tačno te brojeve.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Binary search",
    "Doubling",
    "Grouping consecutive runs",
    "Hash table",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "entry",
    "format!",
    "i64::from",
    "into_values",
    "Slice"
   ],
   "best": "Jedan prolaz",
   "chosen": [
    "Grouping consecutive runs",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Jedan prolaz",
    "Ključ: vrednost − mesto",
    "Skokovi"
   ],
   "lang": "rust"
  },
  {
   "number": 229,
   "title": "Majority Element II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/majority-element-ii/",
   "page": "problems/leetcode_0229_majority_element_2/index.html",
   "date": "2026-12-20",
   "card": "grupisanje",
   "summary": "Sve vrednosti koje se u nizu javljaju više od n/3 puta; može da ih bude najviše dve.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Boyer-Moore voting",
    "Counting",
    "Pigeonhole principle",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "get",
    "let else",
    "or_default",
    "partition_point"
   ],
   "best": "Glasanje sa dva kandidata",
   "chosen": [
    "Boyer-Moore voting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "HashMap sa brojačima",
    "Sortiranje, pa dva mesta",
    "Glasanje sa dva kandidata"
   ],
   "lang": "rust"
  },
  {
   "number": 230,
   "title": "Kth Smallest Element in a BST",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
   "page": "problems/leetcode_0230_kth_smallest_element_in_a_bst/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "k-ta najmanja vrednost u binarnom stablu pretrage: obilazak po redu koji stane čim izbroji k čvorova.",
   "topics": [
    "Binary search tree"
   ],
   "techniques": [
    "Binary search",
    "Bottom-up tree recursion",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "let else",
    "? operator",
    "Option<Box<T>>",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Obilazak do k-tog",
   "chosen": [
    "Recursion",
    "Tree traversal"
   ],
   "time": "O(h + k)",
   "space": "O(h)",
   "solutions": [
    "Ceo obilazak",
    "Obilazak do k-tog",
    "Stablo sa veličinama"
   ],
   "lang": "rust"
  },
  {
   "number": 231,
   "title": "Power of Two",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/power-of-two/",
   "page": "problems/leetcode_0231_power_of_two/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: u programu se zove gotova metoda is_power_of_two, a ona se prevede u iste naredbe",
   "summary": "Da li je ceo broj stepen dvojke; dozvoljeni su i nula i negativni.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Math"
   ],
   "techniques": [
    "Clearing the lowest set bit",
    "Digit by digit"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "i32::MIN and i32::MAX"
   ],
   "best": "Brisanje najnižeg bita",
   "chosen": [
    "Clearing the lowest set bit"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Deljenje sa 2",
    "Deljivost sa 2³⁰",
    "Brisanje najnižeg bita"
   ],
   "lang": "rust"
  },
  {
   "number": 232,
   "title": "Implement Queue using Stacks",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/implement-queue-using-stacks/",
   "page": "problems/leetcode_0232_implement_queue_using_stacks/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: red je u svakom jeziku gotov (u Rustu VecDeque), i nema razloga da se pravi od stekova",
   "summary": "Red sa push, pop, peek i empty, napravljen od samo dva steka.",
   "topics": [
    "Queue",
    "Stack"
   ],
   "techniques": [
    "Two stacks"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "Default",
    "impl and methods",
    "push and pop",
    "while let"
   ],
   "best": "Lenjo presipanje",
   "chosen": [
    "Two stacks"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Presipanje pri upisu",
    "Tamo i nazad pri čitanju",
    "Lenjo presipanje"
   ],
   "lang": "rust"
  },
  {
   "number": 233,
   "title": "Number of Digit One",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/number-of-digit-one/",
   "page": "problems/leetcode_0233_number_of_digit_one/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: koliko je puta napisana jedna cifra je zagonetka; pitanje sa takvim odgovorom se u programima ne sreće",
   "summary": "Koliko se puta cifra 1 javlja u zapisu svih brojeva od 0 do n.",
   "topics": [
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Digit by digit"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "i64::from",
    "leading_zeros and ilog2",
    "match"
   ],
   "best": "Po mestu",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Po vodećoj cifri",
    "Po mestu"
   ],
   "lang": "rust"
  },
  {
   "number": 234,
   "title": "Palindrome Linked List",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/palindrome-linked-list/",
   "page": "problems/leetcode_0234_palindrome_linked_list/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: povezane liste su retke, a za niz ili tekst je provera palindroma jedan red",
   "summary": "Da li se povezana lista isto čita od početka i od kraja.",
   "topics": [
    "Linked list",
    "Palindrome",
    "Recursion"
   ],
   "techniques": [
    "Auxiliary array",
    "In-place modification",
    "Recursion",
    "Reversing a linked list",
    "Two pointers"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "any and all",
    "let else",
    "Lifetimes",
    "mem::replace",
    "Option<Box<T>>",
    "while let"
   ],
   "best": "Okretanje polovine",
   "chosen": [
    "In-place modification",
    "Reversing a linked list"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Preko niza",
    "Rekurzija",
    "Okretanje polovine"
   ],
   "lang": "rust"
  },
  {
   "number": 235,
   "title": "Lowest Common Ancestor of a Binary Search Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
   "page": "problems/leetcode_0235_lowest_common_ancestor_of_a_bst/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "Najniži zajednički predak dva čvora u stablu pretrage: silazak do prvog čvora koji ih razdvoji.",
   "topics": [
    "Binary search tree"
   ],
   "techniques": [
    "Binary search",
    "Bottom-up tree recursion",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary search tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "match",
    "? operator",
    "Rc and RefCell",
    "take_while",
    "while let",
    "zip"
   ],
   "best": "Silazak do razdvajanja",
   "chosen": [
    "Binary search"
   ],
   "time": "O(h)",
   "space": "O(1)",
   "solutions": [
    "Kao za obično stablo",
    "Dva puta od korena",
    "Silazak do razdvajanja"
   ],
   "lang": "rust"
  },
  {
   "number": 236,
   "title": "Lowest Common Ancestor of a Binary Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
   "page": "problems/leetcode_0236_lowest_common_ancestor_of_a_binary_tree/index.html",
   "date": "2026-12-20",
   "card": "stablo",
   "summary": "Najniži zajednički predak dva čvora u stablu bez poretka: obilazak koji pamti jedan put i koliko je od njega ostalo zajedničko.",
   "topics": [
    "Binary tree"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Recursion",
    "Root-to-leaf path",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "HashMap",
    "HashSet",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "extend",
    "match",
    "? operator",
    "Rc and RefCell",
    "swap_remove",
    "while let"
   ],
   "best": "Jedan put sa stekom",
   "chosen": [
    "Root-to-leaf path",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Dva javljanja",
    "Mapa roditelja",
    "Jedan put sa stekom"
   ],
   "lang": "rust"
  },
  {
   "number": 237,
   "title": "Delete Node in a Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/delete-node-in-a-linked-list/",
   "page": "problems/leetcode_0237_delete_node_in_a_linked_list/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: povezane liste su retke, a zadatak počiva na tome da prethodnik nije dat; u programu se on zna ili se element briše iz Vec-a",
   "summary": "Izbriši čvor iz povezane liste kad je dat samo on, bez početka liste.",
   "topics": [
    "Linked list"
   ],
   "techniques": [
    "Node skipping",
    "Shifting values"
   ],
   "structures": [
    "Linked list"
   ],
   "rust": [
    "as_deref_mut",
    "Option<Box<T>>",
    "take"
   ],
   "best": "Useljenje sledećeg",
   "chosen": [
    "Node skipping"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Pomeranje vrednosti",
    "Useljenje sledećeg"
   ],
   "lang": "rust"
  },
  {
   "number": 238,
   "title": "Product of Array Except Self",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/product-of-array-except-self/",
   "page": "problems/leetcode_0238_product_of_array_except_self/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: za zbir i proizvod je dovoljno ukupno bez ovog člana; spajanje svih osim jednog za operacije bez obrnute (prava bez jedne uloge) je ređe, a gotov oblik je na stranici pojma Prefiksni proizvodi",
   "summary": "Za svako mesto niza proizvod svih ostalih brojeva, u O(n) i bez deljenja.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Prefix products"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "rev",
    "with_capacity",
    "wrapping_add",
    "zip"
   ],
   "best": "U nizu odgovora",
   "chosen": [
    "Forward and backward passes",
    "Prefix products"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dva niza",
    "U nizu odgovora"
   ],
   "lang": "rust"
  },
  {
   "number": 239,
   "title": "Sliding Window Maximum",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/sliding-window-maximum/",
   "page": "problems/leetcode_0239_sliding_window_maximum/index.html",
   "date": "2026-12-20",
   "card": "maksimum-u-prozoru",
   "summary": "Najveći broj u svakom položaju prozora od k uzastopnih brojeva.",
   "topics": [
    "Array",
    "Sliding window"
   ],
   "techniques": [
    "Brute force",
    "Lazy deletion",
    "Monotonic queue",
    "Prefix maxima",
    "Sliding window"
   ],
   "structures": [
    "BinaryHeap",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "BinaryHeap",
    "extend",
    "fold",
    "i32::MIN and i32::MAX",
    "is_some_and and is_none_or",
    "split_at",
    "step_by",
    "windows",
    "with_capacity",
    "zip"
   ],
   "best": "Blokovi dužine k",
   "chosen": [
    "Prefix maxima",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(k)",
   "solutions": [
    "Gruba sila",
    "Gomila sa lenjim brisanjem",
    "Monotoni red",
    "Blokovi dužine k"
   ],
   "lang": "rust"
  },
  {
   "number": 240,
   "title": "Search a 2D Matrix II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/search-a-2d-matrix-ii/",
   "page": "problems/leetcode_0240_search_a_2d_matrix_2/index.html",
   "date": "2026-12-20",
   "card": "samo vežba: tabela koja raste i po redovima i po kolonama se kao podatak retko sreće, a za „postoji li broj“ se uzima skup ili indeks",
   "summary": "Da li je broj u tabeli čiji redovi i kolone rastu, ali se redovi ne nadovezuju?",
   "topics": [
    "Matrix"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Staircase search"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "binary_search",
    "get",
    "is_some_and and is_none_or",
    "partition_point"
   ],
   "best": "Stepenice iz ugla",
   "chosen": [
    "Staircase search"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Binarna po kraćoj strani",
    "Stepenice iz ugla"
   ],
   "lang": "rust"
  },
  {
   "number": 241,
   "title": "Different Ways to Add Parentheses",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/different-ways-to-add-parentheses/",
   "page": "problems/leetcode_0241_different_ways_to_add_parentheses/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: u programu se zna kojim redom se izraz računa, a nabrajanje svih rasporeda zagrada nema primenu",
   "summary": "Vrednosti izraza za sve načine da se u njega postave zagrade.",
   "topics": [
    "Catalan numbers",
    "Dynamic programming",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Counting",
    "Divide and conquer",
    "Interval DP",
    "Recursion"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "dedup",
    "enumerate",
    "match",
    "parse",
    "push and pop",
    "Slice",
    "split_at_mut",
    "split_first and split_last",
    "wrapping_add",
    "zip"
   ],
   "best": "Tabela delova",
   "chosen": [
    "Interval DP"
   ],
   "time": "O(Cₙ)",
   "space": "O(Cₙ)",
   "solutions": [
    "Rekurzija",
    "Stek i vraćanje unazad",
    "Tabela delova",
    "Vrednost i broj načina"
   ],
   "lang": "rust"
  },
  {
   "number": 242,
   "title": "Valid Anagram",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-anagram/",
   "page": "problems/leetcode_0242_valid_anagram/index.html",
   "date": "2026-12-22",
   "card": "grupisanje",
   "summary": "Da li se jedna reč dobija premeštanjem slova druge.",
   "topics": [
    "Hash table",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Canonical form",
    "Counting",
    "Direct addressing",
    "Hash table",
    "Sorting"
   ],
   "structures": [
    "Array",
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "entry",
    "match",
    "match guards",
    "or_default",
    "position",
    "swap_remove",
    "zip"
   ],
   "best": "Brojači slova",
   "chosen": [
    "Counting",
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Precrtavanje",
    "Sortiranje",
    "Heš mapa",
    "Brojači slova"
   ],
   "lang": "rust"
  },
  {
   "number": 243,
   "title": "Shortest Word Distance",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/shortest-word-distance/",
   "page": "problems/leetcode_0243_shortest_word_distance/index.html",
   "date": "2026-12-22",
   "card": "najblizi-dogadjaj",
   "summary": "Najmanje rastojanje između dve različite reči u spisku.",
   "topics": [
    "Array",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "enumerate",
    "if let"
   ],
   "best": "Jedan prolaz",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dva spiska mesta",
    "Jedan prolaz"
   ],
   "lang": "rust"
  },
  {
   "number": 244,
   "title": "Shortest Word Distance II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/shortest-word-distance-ii/",
   "page": "problems/leetcode_0244_shortest_word_distance_2/index.html",
   "date": "2026-12-22",
   "card": "najblizi-dogadjaj",
   "summary": "Struktura nad spiskom reči koja na mnogo upita vraća najmanje rastojanje dve reči.",
   "topics": [
    "Array",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Exponential search",
    "Inverted index",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "impl and methods",
    "or_default",
    "partition_point"
   ],
   "best": "Skokovi",
   "chosen": [
    "Exponential search",
    "Inverted index"
   ],
   "time": "O(m log(1 + n/m))",
   "space": "O(N)",
   "solutions": [
    "Prolaz za svaki upit",
    "Dva pokazivača",
    "Binarna pretraga",
    "Skokovi"
   ],
   "lang": "rust"
  },
  {
   "number": 245,
   "title": "Shortest Word Distance III",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/shortest-word-distance-iii/",
   "page": "problems/leetcode_0245_shortest_word_distance_3/index.html",
   "date": "2026-12-22",
   "card": "najblizi-dogadjaj",
   "summary": "Najmanje rastojanje između dve reči u spisku, koje smeju da budu i iste.",
   "topics": [
    "Array",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "enumerate",
    "if let"
   ],
   "best": "Poslednji pogodak",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dva slučaja",
    "Poslednji pogodak"
   ],
   "lang": "rust"
  },
  {
   "number": 246,
   "title": "Strobogrammatic Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/strobogrammatic-number/",
   "page": "problems/leetcode_0246_strobogrammatic_number/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: da li se broj isto čita naopačke je zagonetka; poređenje sa oba kraja je već u zadacima sa palindromima",
   "summary": "Da li se broj, dat kao tekst, vidi isto i kad se list okrene naopačke.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Direct addressing",
    "Simulation",
    "Two pointers"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "as_bytes",
    "const",
    "match",
    "rev",
    "with_capacity"
   ],
   "best": "Sa oba kraja",
   "chosen": [
    "Direct addressing",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Okrenuta kopija",
    "Sa oba kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 247,
   "title": "Strobogrammatic Number II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/strobogrammatic-number-ii/",
   "page": "problems/leetcode_0247_strobogrammatic_number_2/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: brojevi koji se isto čitaju naopačke su zagonetka; nabrajanje svih izbora redom već je na kartici za kombinacije",
   "summary": "Svi brojevi sa n cifara koji se vide isto i kad se list okrene naopačke.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Dynamic programming"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "match",
    "Slice",
    "String::from_utf8",
    "with_capacity"
   ],
   "best": "Od krajeva ka sredini",
   "chosen": [
    "Backtracking"
   ],
   "time": "O(n · K)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Od sredine ka spolja",
    "Od krajeva ka sredini"
   ],
   "lang": "rust"
  },
  {
   "number": 248,
   "title": "Strobogrammatic Number III",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/strobogrammatic-number-iii/",
   "page": "problems/leetcode_0248_strobogrammatic_number_3/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: brojanje brojeva po obliku cifara je zagonetka; deo koji se sreće, opseg kao razlika dva početka, već je na stranici pojma Prefiksni zbirovi",
   "summary": "Koliko brojeva između dve granice od najviše 15 cifara izgleda isto i naopačke.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Digit DP"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "Ordering",
    "parse",
    "rev",
    "Slice"
   ],
   "best": "Cifru po cifru",
   "chosen": [
    "Digit DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Nabrajanje",
    "Cifru po cifru"
   ],
   "lang": "rust"
  },
  {
   "number": 249,
   "title": "Group Shifted Strings",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/group-shifted-strings/",
   "page": "problems/leetcode_0249_group_shifted_strings/index.html",
   "date": "2026-12-22",
   "card": "grupisanje",
   "summary": "Spoji u grupe reči koje se jedna iz druge dobijaju pomeranjem svih slova za isti broj mesta, ukrug.",
   "topics": [
    "Hash table",
    "Modular arithmetic",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Canonical form",
    "Grouping consecutive runs",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "entry",
    "into_values",
    "last_mut",
    "match guards",
    "or_default",
    "Ordering",
    "sort_by",
    "windows",
    "with_capacity",
    "zip"
   ],
   "best": "Udaljenost od prvog slova kao ključ",
   "chosen": [
    "Canonical form"
   ],
   "time": "O(k · n)",
   "space": "O(k · n)",
   "solutions": [
    "Sa svakom grupom",
    "Sortiranje po koracima",
    "Udaljenost od prvog slova kao ključ"
   ],
   "lang": "rust"
  },
  {
   "number": 250,
   "title": "Count Univalue Subtrees",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/count-univalue-subtrees/",
   "page": "problems/leetcode_0250_count_univalue_subtrees/index.html",
   "date": "2026-12-22",
   "card": "stablo",
   "summary": "Izbroj podstabla u kojima svi čvorovi imaju istu vrednost.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Brute force",
    "Depth-first search",
    "Level-order traversal"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "enumerate",
    "if let",
    "let else",
    "push and pop",
    "Rc and RefCell",
    "rev"
   ],
   "best": "Od dece ka roditelju",
   "chosen": [
    "Bottom-up tree recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Svako podstablo iznova",
    "Spisak po nivoima, unazad",
    "Od dece ka roditelju"
   ],
   "lang": "rust"
  },
  {
   "number": 251,
   "title": "Flatten 2D Vector",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/flatten-2d-vector/",
   "page": "problems/leetcode_0251_flatten_2d_vector/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: obilazak spiska spiskova je gotov u biblioteci, `into_iter().flatten()`, i sam preskače prazne",
   "summary": "Iterator kroz spisak redova: next vraća brojeve red po red, a prazni redovi ne smeju da zavaraju has_next.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Auxiliary array",
    "Simulation"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "flat_map",
    "get",
    "impl and methods",
    "into_iter",
    "join and concat",
    "while let"
   ],
   "best": "Red i mesto u redu",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n + R)",
   "space": "O(1)",
   "solutions": [
    "Sve u jedan niz",
    "Red i mesto u redu",
    "Iterator flatten"
   ],
   "lang": "rust"
  },
  {
   "number": 252,
   "title": "Meeting Rooms",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/meeting-rooms/",
   "page": "problems/leetcode_0252_meeting_rooms/index.html",
   "date": "2026-12-22",
   "card": "najvece-istovremeno",
   "summary": "Preklapaju li se ikoja dva sastanka, odnosno može li jedna osoba da stigne na sve.",
   "topics": [
    "Array",
    "Intervals",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Sorting"
   ],
   "structures": [
    "BTreeSet",
    "Vec"
   ],
   "rust": [
    "any and all",
    "fill",
    "is_some_and and is_none_or",
    "sort_unstable_by_key",
    "windows"
   ],
   "best": "Uredi po početku, pa susedi",
   "chosen": [
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređen kalendar",
    "Vreme kao niz polja",
    "Uredi po početku, pa susedi"
   ],
   "lang": "rust"
  },
  {
   "number": 253,
   "title": "Meeting Rooms II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/meeting-rooms-ii/",
   "page": "problems/leetcode_0253_meeting_rooms_2/index.html",
   "date": "2026-12-22",
   "card": "najvece-istovremeno",
   "summary": "Najmanji broj soba za sve sastanke, odnosno koliko ih najviše traje istovremeno.",
   "topics": [
    "Array",
    "Intervals"
   ],
   "techniques": [
    "Brute force",
    "Difference array",
    "Greedy",
    "Prefix sums",
    "Sorting",
    "Sweep line",
    "Two pointers"
   ],
   "structures": [
    "BinaryHeap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "is_some_and and is_none_or",
    "Reverse",
    "sort_unstable_by_key",
    "zip"
   ],
   "best": "Počeci i krajevi odvojeno",
   "chosen": [
    "Sorting",
    "Sweep line",
    "Two pointers"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila po počecima",
    "Gomila soba po kraju",
    "Promene na osi vremena",
    "Počeci i krajevi odvojeno"
   ],
   "lang": "rust"
  },
  {
   "number": 254,
   "title": "Factor Combinations",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/factor-combinations/",
   "page": "problems/leetcode_0254_factor_combinations/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: programu od svih rastavljanja trebaju najviše parovi (redovi puta kolone), a za njih je dovoljna jedna petlja do korena",
   "summary": "Svi načini da se broj napiše kao proizvod manjih činilaca, svaki jednom.",
   "topics": [
    "Combinations",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Pruning",
    "Recursion",
    "Trial division"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "clone",
    "enumerate",
    "extend",
    "push and pop",
    "Slice",
    "take_while",
    "with_capacity"
   ],
   "best": "Samo delioci",
   "chosen": [
    "Backtracking",
    "Pruning",
    "Trial division"
   ],
   "time": "O(√n + K · D)",
   "space": "O(D)",
   "solutions": [
    "Svi brojevi redom",
    "Do korena",
    "Samo delioci"
   ],
   "lang": "rust"
  },
  {
   "number": 255,
   "title": "Verify Preorder Sequence in Binary Search Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/verify-preorder-sequence-in-binary-search-tree/",
   "page": "problems/leetcode_0255_verify_preorder_sequence_in_binary_search_tree/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: zapis stabla u programima uz vrednost nosi i roditelja ili dubinu, pa se oblik ne pogađa iz samih brojeva; stek predaka je na stranici Monotoni stek",
   "summary": "Da li je niz različitih brojeva preorder nekog stabla pretrage, uz O(1) dodatne memorije.",
   "topics": [
    "Array",
    "Binary search tree",
    "Recursion",
    "Stack"
   ],
   "techniques": [
    "Divide and conquer",
    "In-place modification",
    "Monotonic stack",
    "Recursion",
    "Tree from traversals"
   ],
   "structures": [
    "Binary search tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "any and all",
    "i32::MIN and i32::MAX",
    "let else",
    "position",
    "push and pop",
    "Slice",
    "split_at",
    "split_first and split_last",
    "while let"
   ],
   "best": "Stek u samom nizu",
   "chosen": [
    "In-place modification",
    "Monotonic stack"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Podela po korenu",
    "Granice za svako mesto",
    "Stek predaka",
    "Stek u samom nizu"
   ],
   "lang": "rust"
  },
  {
   "number": 256,
   "title": "Paint House",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/paint-house/",
   "page": "problems/leetcode_0256_paint_house/index.html",
   "date": "2026-12-22",
   "card": "najjeftiniji-put",
   "summary": "Najmanja cena bojenja kuća u tri boje, kad susedne ne smeju da budu iste.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Brute force",
    "In-place modification",
    "Recursion",
    "Rolling array",
    "State machine DP"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "if let",
    "let else",
    "Slice patterns",
    "split_at_mut",
    "split_first and split_last"
   ],
   "best": "Tri zbira",
   "chosen": [
    "Rolling array",
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Tabela u ulazu",
    "Tri zbira"
   ],
   "lang": "rust"
  },
  {
   "number": 257,
   "title": "Binary Tree Paths",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/binary-tree-paths/",
   "page": "problems/leetcode_0257_binary_tree_paths/index.html",
   "date": "2026-12-22",
   "card": "stablo",
   "summary": "Svi putevi od korena do lista, svaki kao tekst sa strelicama između vrednosti.",
   "topics": [
    "Binary tree",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Depth-first search",
    "Recursion",
    "Root-to-leaf path"
   ],
   "structures": [
    "Binary tree",
    "String",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "format!",
    "if let",
    "join and concat",
    "push and pop",
    "Rc and RefCell",
    "truncate"
   ],
   "best": "Zajednički tekst",
   "chosen": [
    "Backtracking",
    "Root-to-leaf path"
   ],
   "time": "O(n + h · K)",
   "space": "O(h)",
   "solutions": [
    "Kopija teksta",
    "Brojevi do lista",
    "Zajednički tekst"
   ],
   "lang": "rust"
  },
  {
   "number": 258,
   "title": "Add Digits",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/add-digits/",
   "page": "problems/leetcode_0258_add_digits/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: digitalni koren se u programima ne traži; kontrolne cifre brojeva računa, knjiga i kartica imaju svoja pravila i gotove biblioteke",
   "summary": "Sabiraj cifre broja dok ne ostane jedna; može i bez ijedne petlje.",
   "topics": [
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Digital root",
    "Digit by digit",
    "Simulation"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "div_euclid"
   ],
   "best": "Formula",
   "chosen": [
    "Digital root"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Simulacija",
    "Jedan prolaz",
    "Formula"
   ],
   "lang": "rust"
  },
  {
   "number": 259,
   "title": "3Sum Smaller",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/3sum-smaller/",
   "page": "problems/leetcode_0259_three_sum_smaller/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: broj trojki ispod praga se u programima ne traži; pravilo „prebroj grupu odjednom“ je na stranici pojma Two pointers",
   "summary": "Prebroj trojke mesta čiji je zbir strogo manji od cilja.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Counting",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chunk_by",
    "partition_point",
    "Slice",
    "with_capacity"
   ],
   "best": "Dva pokazivača nad grupama",
   "chosen": [
    "Counting",
    "Sorting",
    "Two pointers"
   ],
   "time": "O(n log n + k²)",
   "space": "O(k)",
   "solutions": [
    "Gruba sila",
    "Binarna pretraga trećeg",
    "Dva pokazivača",
    "Dva pokazivača nad grupama"
   ],
   "lang": "rust"
  },
  {
   "number": 260,
   "title": "Single Number III",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/single-number-iii/",
   "page": "problems/leetcode_0260_single_number_3/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: XOR trik važi samo kad su tačno dva broja bez para, a svi ostali tačno dvaput; za zapise bez para služi skup, sa kartice uparivanje-po-kljucu",
   "summary": "Svaki broj se javlja dvaput osim dva; nađi ta dva bez dodatne memorije.",
   "topics": [
    "Array",
    "Bit manipulation"
   ],
   "techniques": [
    "Hash table",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "fold",
    "get",
    "with_capacity",
    "wrapping_neg"
   ],
   "best": "XOR i podela po bitu",
   "chosen": [
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skup bez para",
    "Sortiranje",
    "XOR i podela po bitu"
   ],
   "lang": "rust"
  },
  {
   "number": 261,
   "title": "Graph Valid Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/graph-valid-tree/",
   "page": "problems/leetcode_0261_graph_valid_tree/index.html",
   "date": "2026-12-22",
   "card": "povezane-oblasti",
   "summary": "Da li n čvorova i spisak neusmerenih veza čine stablo: sve povezano, a bez kruga.",
   "topics": [
    "Graph"
   ],
   "techniques": [
    "Depth-first search",
    "Leaf peeling",
    "Union-Find",
    "XOR"
   ],
   "structures": [
    "Graph",
    "Stack",
    "Union-Find",
    "Vec"
   ],
   "rust": [
    "push and pop",
    "while let"
   ],
   "best": "Skidanje listova",
   "chosen": [
    "Leaf peeling",
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Obilazak sa prethodnim",
    "Union-Find",
    "Skidanje listova"
   ],
   "lang": "rust"
  },
  {
   "number": 262,
   "title": "Trips and Users",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/trips-and-users/",
   "page": "problems/leetcode_0262_trips_and_users/index.html",
   "date": "2026-12-22",
   "card": "grupisanje",
   "summary": "Udeo otkazanih vožnji po danu, samo među vožnjama u kojima ni klijent ni vozač nisu blokirani.",
   "topics": [
    "Databases"
   ],
   "techniques": [
    "Conditional aggregation",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Subquery",
    "Table join"
   ],
   "structures": [
    "Relational table"
   ],
   "rust": [],
   "best": "Dva spajanja i uslovni prosek",
   "chosen": [
    "Conditional aggregation",
    "GROUP BY and aggregates",
    "Table join"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Dva spajanja i uslovni prosek",
    "NOT IN nad spiskom blokiranih",
    "Dva brojanja i LEFT JOIN"
   ],
   "lang": "sql"
  },
  {
   "number": 263,
   "title": "Ugly Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/ugly-number/",
   "page": "problems/leetcode_0263_ugly_number/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: takvi brojevi su u programima važni samo kao dužine za brzu Furijeovu transformaciju, a tada se traži prva pogodna dužina, i biblioteke za to imaju gotovu funkciju",
   "summary": "Da li broj nema drugih prostih činilaca osim 2, 3 i 5.",
   "topics": [
    "Math",
    "Smooth numbers"
   ],
   "techniques": [
    "Brute force",
    "Trial division"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "i64::from",
    "trailing_zeros and count_ones"
   ],
   "best": "Jedan ostatak",
   "chosen": [],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Rastavljanje",
    "Skidanje činilaca",
    "Jedan ostatak"
   ],
   "lang": "rust"
  },
  {
   "number": 264,
   "title": "Ugly Number II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/ugly-number-ii/",
   "page": "problems/leetcode_0264_ugly_number_2/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: redom po veličini takvi brojevi u programima ne trebaju, a prvu pogodnu dužinu za Furijeovu transformaciju daje gotova funkcija; spajanje uređenih izvora ima svoju karticu, a ovde se nizovi prave iz istog niza",
   "summary": "Koji je n-ti po veličini broj bez drugih prostih činilaca osim 2, 3 i 5.",
   "topics": [
    "Dynamic programming",
    "Math",
    "Smooth numbers"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Dynamic programming",
    "Exponential search",
    "Merging sorted arrays"
   ],
   "structures": [
    "BinaryHeap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "extend",
    "leading_zeros and ilog2",
    "Reverse",
    "while let",
    "with_capacity"
   ],
   "best": "Tri pokazivača",
   "chosen": [
    "Dynamic programming",
    "Merging sorted arrays"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Provera redom",
    "Hip",
    "Prebrojavanje",
    "Tri pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 265,
   "title": "Paint House II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/paint-house-ii/",
   "page": "problems/leetcode_0265_paint_house_2/index.html",
   "date": "2026-12-22",
   "card": "najjeftiniji-put",
   "summary": "Najmanja cena bojenja kuća u k boja, kad susedne ne smeju da budu iste.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Forward and backward passes",
    "Rolling array",
    "State machine DP"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "enumerate",
    "fold",
    "mem::swap",
    "Slice"
   ],
   "best": "Dva najmanja",
   "chosen": [
    "Rolling array",
    "State machine DP"
   ],
   "time": "O(k · n)",
   "space": "O(1)",
   "solutions": [
    "Svi prethodni zbirovi",
    "Sa obe strane",
    "Dva najmanja"
   ],
   "lang": "rust"
  },
  {
   "number": 266,
   "title": "Palindrome Permutation",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/palindrome-permutation/",
   "page": "problems/leetcode_0266_palindrome_permutation/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: pitanje da li reč može da postane palindrom je zagonetka; brojanje po ključu je već na kartici za grupisanje",
   "summary": "Da li se od svih slova reči, u drugom redosledu, može složiti palindrom.",
   "topics": [
    "Bit manipulation",
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Counting",
    "Direct addressing",
    "Hash table",
    "Parity",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "Array",
    "HashSet",
    "String"
   ],
   "rust": [
    "Bit shifts",
    "chunk_by",
    "trailing_zeros and count_ones"
   ],
   "best": "Maska parnosti",
   "chosen": [
    "Bitmask",
    "Parity",
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje",
    "Skup bez para",
    "Brojači slova",
    "Maska parnosti"
   ],
   "lang": "rust"
  },
  {
   "number": 267,
   "title": "Palindrome Permutation II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/palindrome-permutation-ii/",
   "page": "problems/leetcode_0267_palindrome_permutation_2/index.html",
   "date": "2026-12-22",
   "card": "sve-kombinacije",
   "summary": "Svi različiti palindromi koji se mogu složiti od svih slova reči.",
   "topics": [
    "Factorial",
    "Palindrome",
    "Permutations",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Counting",
    "Lexicographic order",
    "Parity",
    "Symmetry"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "chunk_by",
    "let else",
    "rposition",
    "Slice",
    "String::from_utf8",
    "swap and reverse",
    "trailing_zeros and count_ones",
    "with_capacity"
   ],
   "best": "Sledeća leva polovina",
   "chosen": [
    "Lexicographic order",
    "Parity",
    "Symmetry"
   ],
   "time": "O(n · K)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Isto slovo na oba kraja",
    "Sledeća leva polovina"
   ],
   "lang": "rust"
  },
  {
   "number": 268,
   "title": "Missing Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/missing-number/",
   "page": "problems/leetcode_0268_missing_number/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: zbir i XOR važe samo kad iz potpuno poznatog opsega nedostaje tačno jedan, bez ponavljanja; u stvarnim podacima se traže sve rupe, a to je na kartici spajanje-opsega",
   "summary": "U nizu su različiti brojevi od 0 do n, bez jednog; nađi koji nedostaje.",
   "topics": [
    "Array",
    "Bit manipulation",
    "Math"
   ],
   "techniques": [
    "Arithmetic series",
    "Cyclic sort",
    "Direct addressing",
    "In-place modification",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "fold",
    "position",
    "sum and product",
    "zip"
   ],
   "best": "Gausov zbir",
   "chosen": [
    "Arithmetic series"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje",
    "Tabela viđenih",
    "Svaki na svoje mesto",
    "XOR mesta i brojeva",
    "Gausov zbir"
   ],
   "lang": "rust"
  },
  {
   "number": 269,
   "title": "Alien Dictionary",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/alien-dictionary/",
   "page": "problems/leetcode_0269_alien_dictionary/index.html",
   "date": "2026-12-22",
   "card": "redosled-zavisnosti",
   "summary": "Red slova nepoznate azbuke, pročitan iz spiska reči koje su po njoj uređene.",
   "topics": [
    "Graph",
    "Lexicographic order",
    "Strings",
    "Topological sort"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Depth-first search",
    "Kahn's algorithm",
    "Recursion",
    "Repeated passes",
    "Three-color DFS"
   ],
   "structures": [
    "Bitmask",
    "Graph",
    "String"
   ],
   "rust": [
    "Bit shifts",
    "char::from",
    "impl and methods",
    "let else",
    "match guards",
    "trailing_zeros and count_ones",
    "windows",
    "zip"
   ],
   "best": "Kanov algoritam",
   "chosen": [
    "Bitmask",
    "Kahn's algorithm"
   ],
   "time": "O(n · L)",
   "space": "O(σ)",
   "solutions": [
    "Svaki par reči",
    "Obrnut završni red",
    "Kanov algoritam"
   ],
   "lang": "rust"
  },
  {
   "number": 270,
   "title": "Closest Binary Search Tree Value",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/closest-binary-search-tree-value/",
   "page": "problems/leetcode_0270_closest_binary_search_tree_value/index.html",
   "date": "2026-12-22",
   "card": "opseg-u-uredjenom",
   "summary": "Vrednost iz stabla pretrage koja je najbliža zadatom realnom broju; kod jednake udaljenosti manja.",
   "topics": [
    "Binary search tree"
   ],
   "techniques": [
    "Binary search",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "f64",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Silazak ka cilju",
   "chosen": [
    "Binary search"
   ],
   "time": "O(h)",
   "space": "O(1)",
   "solutions": [
    "Celo stablo",
    "Po redu do cilja",
    "Silazak ka cilju"
   ],
   "lang": "rust"
  },
  {
   "number": 271,
   "title": "Encode and Decode Strings",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/encode-and-decode-strings/",
   "page": "problems/leetcode_0271_encode_decode_strings/index.html",
   "date": "2026-12-22",
   "card": "citanje-u-delovima",
   "summary": "Spisak tekstova pretvori u jedan tekst i vrati ga nazad, iako u njima sme da bude bilo koji znak. Premium zadatak.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Escaping",
    "Length prefix"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "char::from",
    "join and concat",
    "mem::take",
    "parse",
    "position",
    "split",
    "split_at",
    "while let",
    "with_capacity"
   ],
   "best": "Dužina ispred",
   "chosen": [
    "Length prefix"
   ],
   "time": "O(n · L)",
   "space": "O(1)",
   "solutions": [
    "Znak van azbuke",
    "Znak za izuzetak",
    "Dužina ispred"
   ],
   "lang": "rust"
  },
  {
   "number": 272,
   "title": "Closest Binary Search Tree Value II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/closest-binary-search-tree-value-ii/",
   "page": "problems/leetcode_0272_closest_binary_search_tree_value_2/index.html",
   "date": "2026-12-22",
   "card": "opseg-u-uredjenom",
   "summary": "k vrednosti iz stabla pretrage koje su najbliže zadatom realnom broju.",
   "topics": [
    "Binary search tree"
   ],
   "techniques": [
    "Binary search",
    "Sliding window",
    "Sorting",
    "Tree successor",
    "Tree traversal",
    "Two pointers"
   ],
   "structures": [
    "Binary search tree",
    "Stack",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "f64",
    "let else",
    "push and pop",
    "Rc and RefCell",
    "sort_by",
    "truncate",
    "while let",
    "with_capacity"
   ],
   "best": "Dva steka",
   "chosen": [
    "Tree successor",
    "Tree traversal",
    "Two pointers"
   ],
   "time": "O(h + k)",
   "space": "O(h)",
   "solutions": [
    "Uređivanje po udaljenosti",
    "Prozor po redu",
    "Dva steka"
   ],
   "lang": "rust"
  },
  {
   "number": 273,
   "title": "Integer to English Words",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/integer-to-english-words/",
   "page": "problems/leetcode_0273_integer_to_english_words/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: ispis broja rečima je uzak posao sa pravilima jednog jezika; za iznos na računu treba biblioteka za taj jezik (srpski traži rod i množinu), a podela na grupe od tri cifre je već ovde",
   "summary": "Napiši ceo broj engleskim rečima, onako kako se izgovara.",
   "topics": [
    "Math",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Digit by digit",
    "Recursion"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "const",
    "format!",
    "join and concat",
    "push and pop",
    "retain",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Grupe sleva",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Grupe zdesna",
    "Grupe sleva"
   ],
   "lang": "rust"
  },
  {
   "number": 274,
   "title": "H-Index",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/h-index/",
   "page": "problems/leetcode_0274_h_index/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: h-indeks je mera koja se van nauke retko računa, a prebrojavanje u kante sa zajedničkom poslednjom je već na stranici pojma Value buckets",
   "summary": "Najveće h za koje bar h radova ima bar h citata.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Counting",
    "Quickselect",
    "Sorting",
    "Value buckets"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "rev",
    "Slice",
    "sort_by"
   ],
   "best": "Brojanje",
   "chosen": [
    "Counting",
    "Value buckets"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Svako h",
    "Uređivanje",
    "Podela na pola",
    "Brojanje"
   ],
   "lang": "rust"
  },
  {
   "number": 275,
   "title": "H-Index II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/h-index-ii/",
   "page": "problems/leetcode_0275_h_index_2/index.html",
   "date": "2026-12-22",
   "card": "opseg-u-uredjenom",
   "summary": "H-indeks kad su citati već uređeni rastuće, u O(log n).",
   "topics": [
    "Array",
    "Binary search"
   ],
   "techniques": [
    "Binary search",
    "Exponential search"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "rev"
   ],
   "best": "Skokovi od kraja",
   "chosen": [
    "Binary search",
    "Exponential search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Od kraja",
    "Polovljenje",
    "Skokovi od kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 276,
   "title": "Paint Fence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/paint-fence/",
   "page": "problems/leetcode_0276_paint_fence/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: prebrojavanje rasporeda uz zabranu tri iste zaredom; programima trebaju sami rasporedi ili najjeftiniji među njima, a za najjeftiniji postoji kartica najjeftiniji-put",
   "summary": "Na koliko načina se ograda od n stubova boji sa k boja, kad tri susedna ne smeju biti ista.",
   "topics": [
    "Dynamic programming",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Fast exponentiation",
    "Matrix exponentiation",
    "Recursion",
    "State machine DP"
   ],
   "structures": [
    "Matrix"
   ],
   "rust": [
    "Bit shifts",
    "leading_zeros and ilog2",
    "rev",
    "Slice patterns",
    "sum and product"
   ],
   "best": "Stepenovanje matrice",
   "chosen": [
    "Fast exponentiation",
    "Matrix exponentiation"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dva broja",
    "Stepenovanje matrice"
   ],
   "lang": "rust"
  },
  {
   "number": 277,
   "title": "Find the Celebrity",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-the-celebrity/",
   "page": "problems/leetcode_0277_find_the_celebrity/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: u programima veze stižu kao spisak parova, pa je dovoljno prebrojati ulazne i izlazne; pitanje po pitanje, bez spiska, skoro se ne sreće",
   "summary": "Nađi osobu koju znaju svi, a ona ne zna nikoga, uz najviše 3n pitanja. Premium zadatak.",
   "topics": [
    "Graph"
   ],
   "techniques": [
    "Brute force",
    "Candidate elimination",
    "Counting"
   ],
   "structures": [
    "Graph",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "chunks_exact",
    "impl Fn",
    "position"
   ],
   "best": "Izbacivanje, pa provera",
   "chosen": [
    "Candidate elimination"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Rezultat za svakog",
    "Izbacivanje, pa provera",
    "Turnir"
   ],
   "lang": "rust"
  },
  {
   "number": 278,
   "title": "First Bad Version",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/first-bad-version/",
   "page": "problems/leetcode_0278_first_bad_version/index.html",
   "date": "2026-12-22",
   "card": "prva-promena-odgovora",
   "summary": "Od koje verzije su sve neispravne, uz što manje provera; sredina bez prekoračenja.",
   "topics": [
    "Binary search"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Exponential search"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "impl Fn",
    "saturating_mul"
   ],
   "best": "Polovljenje",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Polovljenje",
    "Skokovi, pa polovljenje"
   ],
   "lang": "rust"
  },
  {
   "number": 279,
   "title": "Perfect Squares",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/perfect-squares/",
   "page": "problems/leetcode_0279_perfect_squares/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: zbir kvadrata se u programima ne traži; srodan stvaran problem je sastavljanje iznosa od što manje novčanica ili pakovanja, a za njega važi samo tabela, i pripada zadatku o kusuru",
   "summary": "Najmanji broj kvadrata celih brojeva čiji je zbir n.",
   "topics": [
    "Dynamic programming",
    "Math"
   ],
   "techniques": [
    "Breadth-first search",
    "Knapsack",
    "Lagrange's four-square theorem",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "f64",
    "match",
    "Ordering",
    "take_while"
   ],
   "best": "Teorema o četiri kvadrata",
   "chosen": [
    "Lagrange's four-square theorem",
    "Two pointers"
   ],
   "time": "O(√n)",
   "space": "O(1)",
   "solutions": [
    "Tabela",
    "Pretraga u širinu",
    "Teorema o četiri kvadrata"
   ],
   "lang": "rust"
  },
  {
   "number": 280,
   "title": "Wiggle Sort",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/wiggle-sort/",
   "page": "problems/leetcode_0280_wiggle_sort/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: raspored u kom se susedi naizmenično penju i spuštaju se u programima ne traži; korisna je samo ideja da se par popravi u prolazu",
   "summary": "Preuredi niz u mestu tako da naizmenično raste i opada. Premium zadatak.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Greedy",
    "In-place modification",
    "Quickselect",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chunks_exact",
    "split_at",
    "step_by",
    "zip"
   ],
   "best": "Jedan prolaz, par po par",
   "chosen": [
    "Greedy",
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uredi, pa zameni susede",
    "Podela po medijani",
    "Jedan prolaz, par po par"
   ],
   "lang": "rust"
  },
  {
   "number": 281,
   "title": "Zigzag Iterator",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/zigzag-iterator/",
   "page": "problems/leetcode_0281_zigzag_iterator/index.html",
   "date": "2026-12-22",
   "card": "naizmenicno-opsluzivanje",
   "summary": "Iterator koji naizmenično uzima po jedan broj iz dva niza, a uz dodatno pitanje iz k nizova ukrug.",
   "topics": [
    "Array",
    "Interleaving",
    "Queue"
   ],
   "techniques": [
    "Auxiliary array",
    "Round robin",
    "Simulation"
   ],
   "structures": [
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "extend",
    "get",
    "impl and methods",
    "into_iter",
    "retain",
    "sum and product",
    "with_capacity"
   ],
   "best": "Čišćenje posle kruga",
   "chosen": [
    "Round robin"
   ],
   "time": "O(n)",
   "space": "O(k)",
   "solutions": [
    "Sve unapred",
    "Krug i niz na redu",
    "Red nizova",
    "Čišćenje posle kruga"
   ],
   "lang": "rust"
  },
  {
   "number": 282,
   "title": "Expression Add Operators",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/expression-add-operators/",
   "page": "problems/leetcode_0282_expression_add_operators/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: umetanje znakova među cifre do zadatog zbira je zagonetka; račun izraza iz teksta je na kartici izraz-iz-teksta, a nabrajanje izbora na kartici sve-kombinacije",
   "summary": "Umetni +, − i * između cifara, i vrati sve izraze koji imaju zadatu vrednost.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Binary search",
    "Bit packing",
    "Brute force",
    "Meet in the middle"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "i64::from",
    "mem::take",
    "partition_point",
    "str::find",
    "take_while",
    "truncate"
   ],
   "best": "Susret na sredini",
   "chosen": [
    "Binary search",
    "Meet in the middle"
   ],
   "time": "O(n · (2,52ⁿ + K))",
   "space": "O(2,52ⁿ)",
   "solutions": [
    "Gruba sila",
    "Vraćanje unazad",
    "Susret na sredini"
   ],
   "lang": "rust"
  },
  {
   "number": 283,
   "title": "Move Zeroes",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/move-zeroes/",
   "page": "problems/leetcode_0283_move_zeroes/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: u programu su to dva reda, retain pa resize; kad i drugu grupu treba sačuvati, dovoljan je sort_by_key po uslovu, jer je stabilan",
   "summary": "Premesti sve nule na kraj niza, u mestu, a ostalima sačuvaj redosled.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Auxiliary array",
    "Brute force",
    "In-place modification",
    "Read and write pointers",
    "Stable partition",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "extend",
    "fill",
    "push and pop",
    "swap and reverse",
    "Vec::remove",
    "with_capacity"
   ],
   "best": "Sabij i dopuni",
   "chosen": [
    "Read and write pointers",
    "Stable partition"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Izvadi i dodaj na kraj",
    "Nov niz",
    "Sabij i dopuni",
    "Zamena sa prvom nulom"
   ],
   "lang": "rust"
  },
  {
   "number": 284,
   "title": "Peeking Iterator",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/peeking-iterator/",
   "page": "problems/leetcode_0284_peeking_iterator/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: pogled na sledeći element bez uzimanja je gotov u biblioteci, `peekable()`, zajedno sa `next_if`",
   "summary": "Omotač oko iteratora koji uz next i has_next ume i peek: pogledaj sledeći broj, a da ostane na redu.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Auxiliary array"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "get",
    "get_or_insert_with",
    "impl and methods",
    "impl Iterator",
    "match",
    "peekable",
    "take"
   ],
   "best": "Tek na pitanje",
   "chosen": [],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Ceo izvor u niz",
    "Uvek jedan unapred",
    "Tek na pitanje"
   ],
   "lang": "rust"
  },
  {
   "number": 285,
   "title": "Inorder Successor in BST",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/inorder-successor-in-bst/",
   "page": "problems/leetcode_0285_inorder_successor_in_bst/index.html",
   "date": "2026-12-22",
   "card": "opseg-u-uredjenom",
   "summary": "Za dati čvor stabla pretrage nađi čvor sa prvom većom vrednošću, ili None ako ga nema.",
   "topics": [
    "Binary search tree"
   ],
   "techniques": [
    "Binary search",
    "Tree successor",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "if let",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Dva slučaja",
   "chosen": [
    "Binary search",
    "Tree successor"
   ],
   "time": "O(h)",
   "space": "O(1)",
   "solutions": [
    "Obilazak po redu",
    "Silazak od korena",
    "Dva slučaja"
   ],
   "lang": "rust"
  },
  {
   "number": 286,
   "title": "Walls and Gates",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/walls-and-gates/",
   "page": "problems/leetcode_0286_walls_and_gates/index.html",
   "date": "2026-12-22",
   "card": "najmanje-koraka",
   "summary": "U svaku praznu sobu tabele upiši broj koraka do najbližih vrata, zaobilazeći zidove.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Breadth-first search",
    "Brute force",
    "Forward and backward passes",
    "Multi-source BFS",
    "Repeated passes"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "chunks_exact",
    "copy_from_slice",
    "enumerate",
    "rev",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Sva vrata odjednom",
   "chosen": [
    "Breadth-first search",
    "Multi-source BFS"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Iz svake sobe",
    "Od svakih vrata",
    "Napred i nazad",
    "Sva vrata odjednom"
   ],
   "lang": "rust"
  },
  {
   "number": 287,
   "title": "Find the Duplicate Number",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-the-duplicate-number/",
   "page": "problems/leetcode_0287_find_the_duplicate_number/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: n + 1 brojeva od 1 do n, uz zabranu i memorije i menjanja, ne sreće se u programu; za duplikate u stvarnim podacima je kartica bez-duplikata, a za lanac koji se vrti krug-u-lancu",
   "summary": "U nizu od n + 1 brojeva od 1 do n nađi onaj koji se ponavlja, bez menjanja niza i sa stalnom memorijom.",
   "topics": [
    "Array",
    "Bit manipulation"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Counting",
    "Counting bits by position",
    "Direct addressing",
    "Pigeonhole principle",
    "Slow and fast pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "enumerate",
    "leading_zeros and ilog2",
    "mem::replace",
    "sum and product"
   ],
   "best": "Niz kao lanac",
   "chosen": [
    "Slow and fast pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Tabela viđenih",
    "Polovljenje vrednosti",
    "Bit po bit",
    "Niz kao lanac"
   ],
   "lang": "rust"
  },
  {
   "number": 288,
   "title": "Unique Word Abbreviation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-word-abbreviation/",
   "page": "problems/leetcode_0288_unique_word_abbreviation/index.html",
   "date": "2026-12-22",
   "card": "uparivanje-po-kljucu",
   "summary": "Struktura nad rečnikom koja kaže da li neka druga reč ima istu skraćenicu (prvo slovo, broj izostavljenih, poslednje slovo).",
   "topics": [
    "Array",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Hash table"
   ],
   "structures": [
    "Array",
    "HashMap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "any and all",
    "const",
    "format!",
    "get",
    "impl and methods",
    "match",
    "or_default"
   ],
   "best": "Tabela",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(L)",
   "space": "O(1)",
   "solutions": [
    "Prolaz za svaki upit",
    "Sve reči po skraćenici",
    "Jedan vlasnik",
    "Tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 289,
   "title": "Game of Life",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/game-of-life/",
   "page": "problems/leetcode_0289_game_of_life/index.html",
   "date": "2026-12-22",
   "card": "samo vežba: igra života se ne sreće u poslu, a ono što je opšte (sve se menja istovremeno, pa čitaj staro a upisuj novo) rešavaju dve table koje menjaju uloge",
   "summary": "Sledeći korak igre života: svako polje živi ili umire prema broju živih suseda, a sva se menjaju istovremeno i u mestu.",
   "topics": [
    "Bit manipulation",
    "Cellular automaton",
    "Matrix"
   ],
   "techniques": [
    "Bit packing",
    "Counting",
    "Counting bits by position",
    "Hash table",
    "In-place modification",
    "Simulation"
   ],
   "structures": [
    "Bitmask",
    "HashMap",
    "HashSet",
    "Matrix"
   ],
   "rust": [
    "Bit shifts",
    "chain",
    "clone",
    "entry",
    "enumerate",
    "fold",
    "let else",
    "rev",
    "try_from"
   ],
   "best": "Red u jednom broju",
   "chosen": [
    "Bit packing",
    "Counting bits by position"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Kopija table",
    "Drugi bit",
    "Samo živa polja",
    "Red u jednom broju"
   ],
   "lang": "rust"
  },
  {
   "number": 290,
   "title": "Word Pattern",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/word-pattern/",
   "page": "problems/leetcode_0290_word_pattern/index.html",
   "date": "2026-12-22",
   "card": "uparivanje-po-kljucu",
   "summary": "Proveri da li tekst prati obrazac: slova i reči su vezani jedan na jedan.",
   "topics": [
    "Bijection",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Direct addressing",
    "Hash table"
   ],
   "structures": [
    "Array",
    "HashMap",
    "String"
   ],
   "rust": [
    "entry",
    "let else",
    "match guards",
    "split",
    "zip"
   ],
   "best": "Tabela od 26 reči",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Dve mape",
    "Poslednje mesto",
    "Tabela od 26 reči"
   ],
   "lang": "rust"
  },
  {
   "number": 291,
   "title": "Word Pattern II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/word-pattern-ii/",
   "page": "problems/leetcode_0291_word_pattern_2/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: rastavljanje teksta na nepoznate reči po obrascu od slova je zagonetka; kad su reči poznate, to je rastavljanje po rečniku",
   "summary": "Može li se tekst bez razmaka iseći na reči tako da prati obrazac, jedan na jedan.",
   "topics": [
    "Bijection",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Hash table",
    "Pruning"
   ],
   "structures": [
    "Array",
    "HashMap",
    "HashSet",
    "String"
   ],
   "rust": [
    "any and all",
    "is_some_and and is_none_or",
    "let else",
    "Lifetimes",
    "split_at",
    "split_first and split_last",
    "strip_prefix"
   ],
   "best": "Sa računom dužina",
   "chosen": [
    "Backtracking",
    "Pruning"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(m)",
   "solutions": [
    "Sve podele",
    "Vraćanje unazad",
    "Prvo dužine",
    "Sa računom dužina"
   ],
   "lang": "rust"
  },
  {
   "number": 292,
   "title": "Nim Game",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/nim-game/",
   "page": "problems/leetcode_0292_nim_game/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: igra sa izmišljenim pravilima, a odgovor je jedan ostatak pri deljenju koji važi samo za njih",
   "summary": "Dvoje naizmenično uzimaju 1, 2 ili 3 kamenčića, i pobeđuje ko uzme poslednji. Da li prvi igrač sigurno pobeđuje?",
   "topics": [
    "Game theory",
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Dynamic programming",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "any and all"
   ],
   "best": "Ostatak pri deljenju sa 4",
   "chosen": [],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Tri poslednja ishoda",
    "Ostatak pri deljenju sa 4"
   ],
   "lang": "rust"
  },
  {
   "number": 293,
   "title": "Flip Game",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/flip-game/",
   "page": "problems/leetcode_0293_flip_game/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: spisak poteza jedne igre; spajanje isečaka teksta je jedan red gotovih naredbi",
   "summary": "Nađi sve redove koji nastaju kad se dva susedna plusa okrenu u minuse.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Brute force"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "clone",
    "enumerate",
    "windows",
    "with_capacity"
   ],
   "best": "Tri dela",
   "chosen": [],
   "time": "O(n²)",
   "space": "O(1)",
   "solutions": [
    "Znak po znak",
    "Tri dela",
    "Okreni i vrati"
   ],
   "lang": "rust"
  },
  {
   "number": 294,
   "title": "Flip Game II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/flip-game-ii/",
   "page": "problems/leetcode_0294_flip_game_2/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: teorija igara za dva igrača sa istim potezima; u programima se ne sreće, a pamćenje po kanonskom obliku je opšta tehnika, bez gotovog koda koji bi se preneo",
   "summary": "Dvoje naizmenično pretvaraju dva susedna plusa u minuse, a ko nema potez, gubi. Da li prvi igrač sigurno pobeđuje?",
   "topics": [
    "Dynamic programming",
    "Game theory",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Canonical form",
    "Dynamic programming",
    "Memoization",
    "Sprague-Grundy theorem",
    "XOR"
   ],
   "structures": [
    "Bitmask",
    "HashMap",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "fill",
    "fold",
    "split",
    "swap_remove",
    "trailing_zeros and count_ones"
   ],
   "best": "Sprag-Grandi",
   "chosen": [
    "Dynamic programming",
    "Sprague-Grundy theorem",
    "XOR"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Vraćanje unazad",
    "Pamćenje celog stanja",
    "Pamćenje dužina delova",
    "Sprag-Grandi"
   ],
   "lang": "rust"
  },
  {
   "number": 295,
   "title": "Find Median from Data Stream",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/find-median-from-data-stream/",
   "page": "problems/leetcode_0295_find_median_from_data_stream/index.html",
   "date": "2026-12-25",
   "card": "najveci-k",
   "summary": "Brojevi stižu jedan po jedan, a u svakom trenutku može da se traži medijana svih do tada.",
   "topics": [
    "Median"
   ],
   "techniques": [
    "Binary search",
    "Counting",
    "Insertion sort",
    "Quickselect",
    "Two heaps",
    "Value buckets"
   ],
   "structures": [
    "BinaryHeap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "Default",
    "f64",
    "impl and methods",
    "match guards",
    "mem::replace",
    "partition_point",
    "push and pop",
    "Reverse",
    "Vec::insert"
   ],
   "best": "Dva hipa",
   "chosen": [
    "Two heaps"
   ],
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": [
    "Tek na pitanje",
    "Uređen niz",
    "Dva hipa",
    "Brojanje po vrednosti"
   ],
   "lang": "rust"
  },
  {
   "number": 296,
   "title": "Best Meeting Point",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/best-meeting-point/",
   "page": "problems/leetcode_0296_best_meeting_point/index.html",
   "date": "2026-12-25",
   "card": "najveci-k",
   "summary": "U tabeli su kuće prijatelja; nađi najmanji mogući zbir puteva do zajedničkog mesta susreta.",
   "topics": [
    "Matrix",
    "Median"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Prefix sums",
    "Quickselect"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "sum and product",
    "zip"
   ],
   "best": "Prelasci preko linija",
   "chosen": [
    "Counting",
    "Prefix sums"
   ],
   "time": "O(m · n)",
   "space": "O(m + n)",
   "solutions": [
    "Svako polje",
    "Dve medijane",
    "Prelasci preko linija"
   ],
   "lang": "rust"
  },
  {
   "number": 297,
   "title": "Serialize and Deserialize Binary Tree",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
   "page": "problems/leetcode_0297_serialize_deserialize_binary_tree/index.html",
   "date": "2026-12-25",
   "card": "stablo",
   "summary": "Binarno stablo pretvori u tekst, i iz tog teksta vrati isto stablo.",
   "topics": [
    "Binary tree",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Bit packing",
    "Level-order traversal",
    "Recursion",
    "Serialization",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "String",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "char::from",
    "clone",
    "extend",
    "format!",
    "impl and methods",
    "impl Iterator",
    "let else",
    "? operator",
    "parse",
    "push and pop",
    "Rc and RefCell",
    "rev",
    "split",
    "while let"
   ],
   "best": "Jedan znak po čvoru",
   "chosen": [
    "Bit packing",
    "Serialization"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Čvor, levo, desno",
    "Nivo po nivo",
    "Jedan znak po čvoru"
   ],
   "lang": "rust"
  },
  {
   "number": 298,
   "title": "Binary Tree Longest Consecutive Sequence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-longest-consecutive-sequence/",
   "page": "problems/leetcode_0298_longest_consecutive_sequence_in_tree/index.html",
   "date": "2026-12-25",
   "card": "stablo",
   "summary": "Najduži put od roditelja ka detetu na kome je svaka sledeća vrednost tačno za jedan veća.",
   "topics": [
    "Binary tree",
    "Depth-first search",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Brute force",
    "Depth-first search",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "match",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Petlja i stek",
   "chosen": [
    "Depth-first search",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Od svakog čvora iznova",
    "Od dece ka roditelju",
    "Od roditelja ka deci",
    "Petlja i stek"
   ],
   "lang": "rust"
  },
  {
   "number": 299,
   "title": "Bulls and Cows",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/bulls-and-cows/",
   "page": "problems/leetcode_0299_bulls_and_cows/index.html",
   "date": "2026-12-25",
   "card": "grupisanje",
   "summary": "Izbroj cifre pokušaja na pravom mestu, i one koje postoje, ali na pogrešnom.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "format!",
    "position",
    "sum and product",
    "zip"
   ],
   "best": "Dve tabele",
   "chosen": [
    "Counting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Precrtavanje",
    "Dve tabele",
    "Jedna tabela sa znakom"
   ],
   "lang": "rust"
  },
  {
   "number": 300,
   "title": "Longest Increasing Subsequence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-increasing-subsequence/",
   "page": "problems/leetcode_0300_longest_increasing_subsequence/index.html",
   "date": "2026-12-25",
   "card": "najmanje-premestanja",
   "summary": "Dužina najdužeg strogo rastućeg podniza, uz preskakanje brojeva ali bez promene redosleda.",
   "topics": [
    "Array",
    "Binary search",
    "Dynamic programming",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Dynamic programming",
    "Longest increasing subsequence",
    "Recursion"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "fold",
    "is_some_and and is_none_or",
    "let else",
    "partition_point",
    "split_first and split_last",
    "with_capacity",
    "zip"
   ],
   "best": "Repovi i binarna pretraga",
   "chosen": [
    "Binary search",
    "Longest increasing subsequence"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Uzmi ili preskoči",
    "Tabela po poslednjem članu",
    "Repovi i binarna pretraga"
   ],
   "lang": "rust"
  },
  {
   "number": 301,
   "title": "Remove Invalid Parentheses",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/remove-invalid-parentheses/",
   "page": "problems/leetcode_0301_remove_invalid_parentheses/index.html",
   "date": "2026-12-25",
   "card": "ugnjezdjenost",
   "summary": "Obriši najmanji broj zagrada da ostale budu ispravno uparene, i vrati sve različite tekstove.",
   "topics": [
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Breadth-first search",
    "Counting",
    "Skipping duplicates"
   ],
   "structures": [
    "Bitmask",
    "HashSet",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "join and concat",
    "let else",
    "match guards",
    "mem::swap",
    "push and pop",
    "trailing_zeros and count_ones",
    "with_capacity",
    "wrapping_neg"
   ],
   "best": "Dve nezavisne strane",
   "chosen": [
    "Bitmask",
    "Skipping duplicates"
   ],
   "time": "O(n · K)",
   "space": "O(K)",
   "solutions": [
    "Nivo po nivo",
    "Vraćanje unazad",
    "Prvi višak",
    "Dve nezavisne strane"
   ],
   "lang": "rust"
  },
  {
   "number": 302,
   "title": "Smallest Rectangle Enclosing Black Pixels",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/smallest-rectangle-enclosing-black-pixels/",
   "page": "problems/leetcode_0302_smallest_rectangle_enclosing_black_pixels/index.html",
   "date": "2026-12-25",
   "card": "povezane-oblasti",
   "summary": "Površina najmanjeg pravougaonika oko jedne povezane crne oblasti, kad je dato jedno njeno polje.",
   "topics": [
    "Array",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Depth-first search",
    "Flood fill"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "any and all",
    "enumerate",
    "impl Fn",
    "push and pop",
    "while let",
    "wrapping_add"
   ],
   "best": "Binarna pretraga",
   "chosen": [
    "Binary search"
   ],
   "time": "O(m log n + n log m)",
   "space": "O(1)",
   "solutions": [
    "Ceo prolaz",
    "Obilazak oblasti",
    "Binarna pretraga"
   ],
   "lang": "rust"
  },
  {
   "number": 303,
   "title": "Range Sum Query - Immutable",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/range-sum-query-immutable/",
   "page": "problems/leetcode_0303_range_sum_query_immutable/index.html",
   "date": "2026-12-25",
   "card": "zbir-dela-niza",
   "summary": "Struktura nad nizom koji se ne menja: zbir bilo kog dela, u mnogo poziva.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Prefix sums"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "impl and methods",
    "Slice",
    "sum and product",
    "with_capacity"
   ],
   "best": "Prefiksni zbirovi",
   "chosen": [
    "Prefix sums"
   ],
   "time": "O(n + q)",
   "space": "O(n)",
   "solutions": [
    "Svako pitanje posebno",
    "Svi odgovori unapred",
    "Prefiksni zbirovi"
   ],
   "lang": "rust"
  },
  {
   "number": 304,
   "title": "Range Sum Query 2D - Immutable",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/range-sum-query-2d-immutable/",
   "page": "problems/leetcode_0304_range_sum_query_2d_immutable/index.html",
   "date": "2026-12-25",
   "card": "zbir-dela-niza",
   "summary": "Struktura nad tabelom koja se ne menja: zbir bilo kog pravougaonika u O(1).",
   "topics": [
    "Matrix"
   ],
   "techniques": [
    "2D prefix sums",
    "Brute force",
    "Inclusion-exclusion",
    "Prefix sums"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "impl and methods",
    "Slice",
    "split_at_mut",
    "sum and product",
    "with_capacity",
    "zip"
   ],
   "best": "Zbirovi od gornjeg levog ugla",
   "chosen": [
    "2D prefix sums",
    "Inclusion-exclusion"
   ],
   "time": "O(m · n + q)",
   "space": "O(m · n)",
   "solutions": [
    "Polje po polje",
    "Prefiksni zbirovi po redu",
    "Zbirovi od gornjeg levog ugla"
   ],
   "lang": "rust"
  },
  {
   "number": 305,
   "title": "Number of Islands II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/number-of-islands-ii/",
   "page": "problems/leetcode_0305_number_of_islands_2/index.html",
   "date": "2026-12-25",
   "card": "povezane-oblasti",
   "summary": "Voda se polje po polje pretvara u kopno, a posle svakog dodavanja se vraća broj ostrva.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Brute force",
    "Flood fill",
    "Union-Find"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Union-Find",
    "Vec"
   ],
   "rust": [
    "const",
    "extend",
    "mem::take",
    "push and pop",
    "while let",
    "with_capacity",
    "wrapping_add"
   ],
   "best": "Union-Find",
   "chosen": [
    "Union-Find"
   ],
   "time": "O(m · n + k · α(m · n))",
   "space": "O(m · n)",
   "solutions": [
    "Brojanje ispočetka",
    "Prepisivanje oznaka",
    "Union-Find"
   ],
   "lang": "rust"
  },
  {
   "number": 306,
   "title": "Additive Number",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/additive-number/",
   "page": "problems/leetcode_0306_additive_number/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: prepoznavanje niza zbirova u ciframa bez razmaka je zagonetka; sabiranje dugih brojeva radi gotova biblioteka",
   "summary": "Mogu li cifre da se iseku na bar tri broja tako da je svaki od trećeg zbir prethodna dva?",
   "topics": [
    "Math",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Carry propagation",
    "Digit by digit",
    "Rolling hash"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "const",
    "get",
    "is_some_and and is_none_or",
    "let else",
    "rev",
    "Slice",
    "strip_prefix",
    "wrapping_add"
   ],
   "best": "Vrednosti početaka",
   "chosen": [
    "Rolling hash"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Vraćanje unazad",
    "Sabiranje kao tekst",
    "Poređenje u mestu",
    "Vrednosti početaka"
   ],
   "lang": "rust"
  },
  {
   "number": 307,
   "title": "Range Sum Query - Mutable",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/range-sum-query-mutable/",
   "page": "problems/leetcode_0307_range_sum_query_mutable/index.html",
   "date": "2026-12-25",
   "card": "zbir-dela-niza",
   "summary": "Zbir dela niza, na zahtev, dok se između pitanja pojedini brojevi menjaju.",
   "topics": [
    "Array",
    "Bit manipulation"
   ],
   "techniques": [
    "Brute force",
    "Fenwick tree",
    "Prefix sums",
    "Segment tree",
    "Square root decomposition"
   ],
   "structures": [
    "Fenwick tree",
    "Segment tree",
    "Vec"
   ],
   "rust": [
    "chunks",
    "extend",
    "impl and methods",
    "mem::replace",
    "rev",
    "sum and product",
    "with_capacity",
    "wrapping_neg"
   ],
   "best": "Fenwick tree",
   "chosen": [
    "Fenwick tree"
   ],
   "time": "O(log n)",
   "space": "O(n)",
   "solutions": [
    "Samo brojevi",
    "Zbirovi od početka",
    "Blokovi od √n",
    "Segment tree",
    "Fenwick tree"
   ],
   "lang": "rust"
  },
  {
   "number": 308,
   "title": "Range Sum Query 2D - Mutable",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/range-sum-query-2d-mutable/",
   "page": "problems/leetcode_0308_range_sum_query_2d_mutable/index.html",
   "date": "2026-12-25",
   "card": "zbir-dela-niza",
   "summary": "Zbir pravougaonika u tabeli, na zahtev, dok se između pitanja pojedina polja menjaju.",
   "topics": [
    "Array",
    "Matrix"
   ],
   "techniques": [
    "2D prefix sums",
    "Brute force",
    "Fenwick tree",
    "Prefix sums"
   ],
   "structures": [
    "Fenwick tree",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "enumerate",
    "impl and methods",
    "mem::replace",
    "push and pop",
    "split_at_mut",
    "sum and product",
    "with_capacity",
    "wrapping_neg",
    "zip"
   ],
   "best": "Fenwick tree u dve ose",
   "chosen": [
    "Fenwick tree"
   ],
   "time": "O(log m · log n)",
   "space": "O(m · n)",
   "solutions": [
    "Samo tabela",
    "Zbirovi od ugla",
    "Zbirovi u svakom redu",
    "Fenwick tree u dve ose"
   ],
   "lang": "rust"
  },
  {
   "number": 309,
   "title": "Best Time to Buy and Sell Stock with Cooldown",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
   "page": "problems/leetcode_0309_best_time_to_buy_and_sell_stock_with_cooldown/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: trgovina sa unapred poznatim cenama se u programu ne sreće; korisna je sama tehnika, stanje za „juče sam radio, danas ne smem“, a ona je na stranici pojma State machine DP",
   "summary": "Najveća zarada uz neograničen broj trgovina, ali dan posle prodaje ne sme da se kupuje.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Recursion",
    "Rolling array",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "get",
    "let else",
    "Slice",
    "split_first and split_last"
   ],
   "best": "Tri stanja",
   "chosen": [
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Svaka kupovina za svaku prodaju",
    "Tri stanja"
   ],
   "lang": "rust"
  },
  {
   "number": 310,
   "title": "Minimum Height Trees",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-height-trees/",
   "page": "problems/leetcode_0310_minimum_height_trees/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: mreža bez ijednog kruga, sa vezama koje sve vrede isto i pitanjem gde je sredina, retko se sreće; u stvarnim mrežama postoje krugovi i dužine, a tada se meri rastojanje iz svakog mesta",
   "summary": "Koji čvorovi stabla, uzeti za koren, daju najmanju visinu; uvek su najviše dva.",
   "topics": [
    "Graph"
   ],
   "techniques": [
    "Breadth-first search",
    "Brute force",
    "Leaf peeling",
    "Prefix sums",
    "Rerooting",
    "Tree center",
    "XOR"
   ],
   "structures": [
    "Graph",
    "Queue",
    "Vec"
   ],
   "rust": [
    "extend",
    "push and pop",
    "rev",
    "with_capacity"
   ],
   "best": "Skidanje listova",
   "chosen": [
    "Leaf peeling",
    "Tree center",
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Svaki koren",
    "Najduži put",
    "Premeštanje korena",
    "Skidanje listova"
   ],
   "lang": "rust"
  },
  {
   "number": 311,
   "title": "Sparse Matrix Multiplication",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sparse-matrix-multiplication/",
   "page": "problems/leetcode_0311_sparse_matrix_multiplication/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: za velike retke tabele postoje gotove biblioteke, a isti račun nad zapisima (korisnik, uloga, pravo) je spajanje po ključu i sabiranje, za koje kartice već postoje",
   "summary": "Pomnoži dve tabele u kojima su skoro sva polja nule.",
   "topics": [
    "Array",
    "Matrix"
   ],
   "techniques": [
    "Brute force"
   ],
   "structures": [
    "Matrix",
    "Sparse matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "Slice",
    "sum and product",
    "zip"
   ],
   "best": "Preskoči nule",
   "chosen": [],
   "time": "O(k · m · n)",
   "space": "O(1)",
   "solutions": [
    "Po definiciji",
    "Preskoči nule",
    "Sažeti redovi"
   ],
   "lang": "rust"
  },
  {
   "number": 312,
   "title": "Burst Balloons",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/burst-balloons/",
   "page": "problems/leetcode_0312_burst_balloons/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: igra u kojoj se susedi spajaju i množe se ne sreće u programima; opšti oblik, izbor poslednjeg koraka u delu niza, objašnjen je na stranici pojma Interval DP",
   "summary": "Kojim redom probušiti balone da zbir proizvoda sa susedima bude najveći.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Dynamic programming",
    "Interval DP"
   ],
   "structures": [
    "Bitmask",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "get",
    "leading_zeros and ilog2",
    "rev",
    "trailing_zeros and count_ones",
    "Vec::insert",
    "Vec::remove"
   ],
   "best": "Poslednji balon",
   "chosen": [
    "Interval DP"
   ],
   "time": "O(n³)",
   "space": "O(n²)",
   "solutions": [
    "Svi redosledi",
    "Skup preostalih",
    "Poslednji balon"
   ],
   "lang": "rust"
  },
  {
   "number": 313,
   "title": "Super Ugly Number",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/super-ugly-number/",
   "page": "problems/leetcode_0313_super_ugly_number/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: takav niz brojeva u programima ne treba; spajanje mnogo uređenih izvora ima svoju karticu, a ovde izvori nastaju iz samog rezultata",
   "summary": "Koji je n-ti po veličini broj čiji su svi prosti činioci sa zadatog spiska.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Math",
    "Smooth numbers"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Dynamic programming",
    "Merging sorted arrays",
    "Segment tree",
    "Trial division"
   ],
   "structures": [
    "Segment tree",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "fold",
    "saturating_mul",
    "with_capacity",
    "zip"
   ],
   "best": "Drvo pobednika",
   "chosen": [
    "Bit packing",
    "Dynamic programming",
    "Merging sorted arrays",
    "Segment tree"
   ],
   "time": "O(n log k)",
   "space": "O(n + k)",
   "solutions": [
    "Provera redom",
    "Pokazivači",
    "Drvo pobednika"
   ],
   "lang": "rust"
  },
  {
   "number": 314,
   "title": "Binary Tree Vertical Order Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/binary-tree-vertical-order-traversal/",
   "page": "problems/leetcode_0314_binary_tree_vertical_order_traversal/index.html",
   "date": "2026-12-25",
   "card": "grupisanje",
   "summary": "Vrednosti binarnog stabla po kolonama sleva nadesno, a u svakoj koloni odozgo nadole.",
   "topics": [
    "Binary tree",
    "Sorting"
   ],
   "techniques": [
    "Counting",
    "Depth-first search",
    "Grouping consecutive runs",
    "Level-order traversal",
    "Sorting"
   ],
   "structures": [
    "Binary tree",
    "BTreeMap",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "chunk_by",
    "clone",
    "entry",
    "extend",
    "into_values",
    "let else",
    "or_default",
    "Rc and RefCell",
    "while let",
    "with_capacity"
   ],
   "best": "Prvo prebroj, pa razvrstaj",
   "chosen": [
    "Counting",
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "U dubinu, pa sortiranje",
    "Mapa kolona",
    "Kolone rastu na oba kraja",
    "Prvo prebroj, pa razvrstaj"
   ],
   "lang": "rust"
  },
  {
   "number": 315,
   "title": "Count of Smaller Numbers After Self",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/count-of-smaller-numbers-after-self/",
   "page": "problems/leetcode_0315_count_of_smaller_numbers_after_self/index.html",
   "date": "2026-12-25",
   "card": "neslaganje-redosleda",
   "summary": "Za svaki broj niza prebroj koliko je brojeva desno od njega strogo manje.",
   "topics": [
    "Array",
    "Inversions",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Fenwick tree",
    "Merge sort"
   ],
   "structures": [
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "chunks",
    "enumerate",
    "fold",
    "let else",
    "mem::swap",
    "partition_point",
    "rev",
    "split_at",
    "Vec::insert",
    "wrapping_neg",
    "zip"
   ],
   "best": "Fenvikovo stablo",
   "chosen": [
    "Fenwick tree"
   ],
   "time": "O(R + n log R)",
   "space": "O(R)",
   "solutions": [
    "Gruba sila",
    "Uređen spisak",
    "Sortiranje spajanjem",
    "Fenvikovo stablo"
   ],
   "lang": "rust"
  },
  {
   "number": 316,
   "title": "Remove Duplicate Letters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/remove-duplicate-letters/",
   "page": "problems/leetcode_0316_remove_duplicate_letters/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: najmanja reč od po jednog primerka svakog slova je zagonetka; u programima se iz duplikata zadržava prvi ili poslednji zapis, a to je na kartici bez-duplikata",
   "summary": "Izbaci ponovljena slova tako da svako ostane jednom, a reč bude leksikografski najmanja.",
   "topics": [
    "Lexicographic order",
    "Stack",
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Greedy",
    "Monotonic stack"
   ],
   "structures": [
    "Bitmask",
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "char::from",
    "const",
    "enumerate",
    "let else",
    "push and pop",
    "split_first and split_last",
    "String::from_utf8",
    "while let",
    "with_capacity"
   ],
   "best": "Monotoni stek",
   "chosen": [
    "Greedy",
    "Monotonic stack"
   ],
   "time": "O(n)",
   "space": "O(σ)",
   "solutions": [
    "Svi izbori",
    "Slovo po slovo",
    "Monotoni stek"
   ],
   "lang": "rust"
  },
  {
   "number": 317,
   "title": "Shortest Distance from All Buildings",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/shortest-distance-from-all-buildings/",
   "page": "problems/leetcode_0317_shortest_distance_from_all_buildings/index.html",
   "date": "2026-12-25",
   "card": "najmanje-koraka",
   "summary": "Nađi prazno polje sa najmanjim zbirom najkraćih puteva do svih zgrada, zaobilazeći prepreke.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Breadth-first search",
    "Brute force",
    "Counting",
    "Pruning"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "match",
    "sum and product",
    "while let",
    "with_capacity",
    "wrapping_add",
    "zip"
   ],
   "best": "Od svake zgrade",
   "chosen": [
    "Breadth-first search",
    "Pruning"
   ],
   "time": "O(m² · n²)",
   "space": "O(m · n)",
   "solutions": [
    "Iz svakog praznog polja",
    "Od svake zgrade",
    "Donja granica"
   ],
   "lang": "rust"
  },
  {
   "number": 318,
   "title": "Maximum Product of Word Lengths",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-product-of-word-lengths/",
   "page": "problems/leetcode_0318_maximum_product_of_word_lengths/index.html",
   "date": "2026-12-25",
   "card": "skup-osobina",
   "summary": "Najveći proizvod dužina dve reči koje nemaju nijedno zajedničko slovo.",
   "topics": [
    "Array",
    "Bit manipulation",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Pruning",
    "Sorting"
   ],
   "structures": [
    "Bitmask",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "chunks",
    "enumerate",
    "fold",
    "partition_point",
    "position",
    "Reverse",
    "Slice",
    "sort_unstable_by_key"
   ],
   "best": "Skupovi od najduže reči",
   "chosen": [
    "Bitmask",
    "Pruning",
    "Sorting"
   ],
   "time": "O(N + n²)",
   "space": "O(n)",
   "solutions": [
    "Slovo po slovo",
    "Skupovi, svi parovi",
    "Skupovi od najduže reči"
   ],
   "lang": "rust"
  },
  {
   "number": 319,
   "title": "Bulb Switcher",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/bulb-switcher/",
   "page": "problems/leetcode_0319_bulb_switcher/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: zagonetka koja se svodi na ceo deo korena, a za njega postoji gotova funkcija",
   "summary": "Od n ugašenih sijalica se u krugu k prebaci svaka k-ta. Koliko ih na kraju svetli?",
   "topics": [
    "Math"
   ],
   "techniques": [
    "Parity",
    "Simulation",
    "Trial division"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "f64",
    "step_by"
   ],
   "best": "Koren",
   "chosen": [
    "Parity"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Simulacija",
    "Parnost delilaca",
    "Brojanje kvadrata",
    "Koren"
   ],
   "lang": "rust"
  },
  {
   "number": 320,
   "title": "Generalized Abbreviation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/generalized-abbreviation/",
   "page": "problems/leetcode_0320_generalized_abbreviation/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: nabrajanje svih podskupova je već na kartici sve-kombinacije, a ovakav zapis skraćenica se u programima ne sreće",
   "summary": "Nabroj sve skraćenice reči, gde se svaka grupa sakrivenih slova zamenjuje svojom dužinom.",
   "topics": [
    "Strings",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Doubling"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "char::from",
    "let else",
    "truncate",
    "with_capacity"
   ],
   "best": "Udvostručavanje",
   "chosen": [
    "Doubling"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(2ⁿ)",
   "solutions": [
    "Vraćanje unazad",
    "Bitmaske",
    "Udvostručavanje"
   ],
   "lang": "rust"
  },
  {
   "number": 321,
   "title": "Create Maximum Number",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/create-maximum-number/",
   "page": "problems/leetcode_0321_create_maximum_number/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: sastavljanje najvećeg broja od cifara dva niza je zagonetka; spajanje stvarno uređenih izvora je na kartici spajanje-uredjenih",
   "summary": "Od cifara dva niza, bez promene redosleda, sastavi najveći broj od k cifara.",
   "topics": [
    "Array",
    "Interleaving",
    "Lexicographic order",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Greedy",
    "Merging sorted arrays",
    "Monotonic stack",
    "Pareto front"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "is_some_and and is_none_or",
    "last_mut",
    "let else",
    "Lifetimes",
    "match guards",
    "push and pop",
    "rev",
    "saturating_mul",
    "Slice",
    "split_first and split_last",
    "truncate",
    "with_capacity"
   ],
   "best": "Cifra po cifra, sa frontom",
   "chosen": [
    "Greedy",
    "Monotonic stack",
    "Pareto front"
   ],
   "time": "O(m + n + k · min(m, n))",
   "space": "O(m + n)",
   "solutions": [
    "Svi izbori",
    "Podela i spajanje",
    "Cifra po cifra, sa frontom"
   ],
   "lang": "rust"
  },
  {
   "number": 322,
   "title": "Coin Change",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/coin-change/",
   "page": "problems/leetcode_0322_coin_change/index.html",
   "date": "2026-12-25",
   "card": "izbor-do-zbira",
   "summary": "Najmanji broj kovanica čiji je zbir tačno zadat iznos, ili −1.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Breadth-first search",
    "Dynamic programming",
    "Knapsack",
    "Pruning"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "split_at_mut",
    "split_first and split_last",
    "step_by",
    "zip"
   ],
   "best": "Tabela po iznosu",
   "chosen": [
    "Dynamic programming",
    "Knapsack"
   ],
   "time": "O(k · n)",
   "space": "O(n)",
   "solutions": [
    "Isprobavanje sa odsecanjem",
    "Tabela po iznosu",
    "Pretraga u širinu",
    "Slojevi u bitovima"
   ],
   "lang": "rust"
  },
  {
   "number": 323,
   "title": "Number of Connected Components in an Undirected Graph",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/",
   "page": "problems/leetcode_0323_number_of_connected_components/index.html",
   "date": "2026-12-25",
   "card": "povezane-oblasti",
   "summary": "Koliko odvojenih delova ima graf zadat brojem čvorova i spiskom neusmerenih veza.",
   "topics": [
    "Graph"
   ],
   "techniques": [
    "Brute force",
    "Depth-first search",
    "Union-Find"
   ],
   "structures": [
    "Graph",
    "Stack",
    "Union-Find",
    "Vec"
   ],
   "rust": [
    "push and pop",
    "while let"
   ],
   "best": "Union-Find",
   "chosen": [
    "Union-Find"
   ],
   "time": "O(n + e · α(n))",
   "space": "O(n)",
   "solutions": [
    "Prepisivanje oznaka",
    "Obilazak",
    "Union-Find"
   ],
   "lang": "rust"
  },
  {
   "number": 324,
   "title": "Wiggle Sort II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/wiggle-sort-ii/",
   "page": "problems/leetcode_0324_wiggle_sort_2/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: naizmenično penjanje i spuštanje se u programima ne traži; razdvajanje istih stavki pokriva kartica naizmenicno-opsluzivanje, a medijanu najveci-k",
   "summary": "Preuredi niz u mestu tako da naizmenično strogo raste i strogo opada.",
   "topics": [
    "Array",
    "Median",
    "Sorting"
   ],
   "techniques": [
    "Counting",
    "Dutch national flag",
    "In-place modification",
    "Quickselect",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "chain",
    "let else",
    "rev",
    "split_at",
    "step_by",
    "swap and reverse",
    "zip"
   ],
   "best": "Podela oko medijane",
   "chosen": [
    "Dutch national flag",
    "In-place modification",
    "Quickselect"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uređene polovine unazad",
    "Prebrojavanje",
    "Podela oko medijane"
   ],
   "lang": "rust"
  },
  {
   "number": 325,
   "title": "Maximum Size Subarray Sum Equals k",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/",
   "page": "problems/leetcode_0325_maximum_size_subarray_sum_equals_k/index.html",
   "date": "2026-12-25",
   "card": "najduzi-deo",
   "summary": "Nađi dužinu najdužeg neprekidnog dela niza čiji je zbir tačno k. Premium zadatak.",
   "topics": [
    "Array",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Prefix sums",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Hash table",
    "Vec"
   ],
   "rust": [
    "chunk_by",
    "entry",
    "i64::from",
    "with_capacity",
    "zip"
   ],
   "best": "Sopstvena heš tabela",
   "chosen": [
    "Complement lookup",
    "Prefix sums"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređeni zbirovi",
    "Mapa prvih mesta",
    "Sopstvena heš tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 326,
   "title": "Power of Three",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/power-of-three/",
   "page": "problems/leetcode_0326_power_of_three/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: da li je broj stepen trojke se u programima ne pita; za dvojku, gde se pita, postoji gotova metoda is_power_of_two",
   "summary": "Da li je ceo broj stepen trojke; dozvoljeni su i nula i negativni.",
   "topics": [
    "Math"
   ],
   "techniques": [
    "Digit by digit",
    "Direct addressing"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "checked_mul",
    "const",
    "leading_zeros and ilog2"
   ],
   "best": "Jedini kandidat po dužini zapisa",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Deljenje sa 3",
    "Deljivost sa 3¹⁹",
    "Jedini kandidat po dužini zapisa"
   ],
   "lang": "rust"
  },
  {
   "number": 327,
   "title": "Count of Range Sum",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/count-of-range-sum/",
   "page": "problems/leetcode_0327_count_of_range_sum/index.html",
   "date": "2026-12-25",
   "card": "neslaganje-redosleda",
   "summary": "Prebroj neprekidne delove niza čiji je zbir u zadatom opsegu.",
   "topics": [
    "Array",
    "Inversions",
    "Sorting",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Coordinate compression",
    "Fenwick tree",
    "Merge sort",
    "Prefix sums",
    "Two pointers"
   ],
   "structures": [
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "chunks",
    "dedup",
    "i64::from",
    "partition_point",
    "split_at",
    "Vec::insert",
    "wrapping_neg"
   ],
   "best": "Sortiranje spajanjem",
   "chosen": [
    "Merge sort",
    "Prefix sums",
    "Two pointers"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređen spisak zbirova",
    "Fenvikovo stablo",
    "Sortiranje spajanjem"
   ],
   "lang": "rust"
  },
  {
   "number": 328,
   "title": "Odd Even Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/odd-even-linked-list/",
   "page": "problems/leetcode_0328_odd_even_linked_list/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: povezane liste su retke, a svaki drugi element niza ili iteratora daje step_by",
   "summary": "Preuredi povezanu listu: prvo čvorovi sa neparnih mesta, pa sa parnih, bez promene redosleda unutar grupe.",
   "topics": [
    "Linked list",
    "Recursion"
   ],
   "techniques": [
    "Appending to a list tail",
    "In-place modification",
    "Recursion",
    "Stable partition"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "chain",
    "let else",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "Option::insert",
    "rev",
    "step_by",
    "take",
    "while let"
   ],
   "best": "Dve liste",
   "chosen": [
    "Appending to a list tail",
    "Stable partition"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Čvorovi u nizu",
    "Rekurzija",
    "Izvuci parne",
    "Dve liste"
   ],
   "lang": "rust"
  },
  {
   "number": 329,
   "title": "Longest Increasing Path in a Matrix",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/longest-increasing-path-in-a-matrix/",
   "page": "problems/leetcode_0329_longest_increasing_path/index.html",
   "date": "2026-12-25",
   "card": "redosled-zavisnosti",
   "summary": "Dužina najdužeg puta kroz tabelu po kom brojevi strogo rastu, u četiri smera.",
   "topics": [
    "Dynamic programming",
    "Graph",
    "Matrix",
    "Recursion",
    "Topological sort"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Depth-first search",
    "Dynamic programming",
    "Grid traversal",
    "Kahn's algorithm",
    "Level-order traversal",
    "Memoization",
    "Recursion",
    "Sorting"
   ],
   "structures": [
    "Directed acyclic graph",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "get",
    "is_some_and and is_none_or",
    "with_capacity",
    "wrapping_add"
   ],
   "best": "Skidanje slojeva",
   "chosen": [
    "Kahn's algorithm",
    "Level-order traversal"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Svi putevi",
    "Rekurzija sa pamćenjem",
    "Redom po veličini",
    "Skidanje slojeva"
   ],
   "lang": "rust"
  },
  {
   "number": 330,
   "title": "Patching Array",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/patching-array/",
   "page": "problems/leetcode_0330_patching_array/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: dopuna niza da svaki zbir postoji je zagonetka; izbor tegova ili apoena se u programima zadaje unapred",
   "summary": "Dodaj uređenom nizu što manje brojeva da svaki broj od 1 do n bude zbir nekih elemenata.",
   "topics": [
    "Array",
    "Math",
    "Subsets"
   ],
   "techniques": [
    "Brute force",
    "Doubling",
    "Dynamic programming",
    "Greedy",
    "Iterative deepening",
    "Knapsack"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "i64::from",
    "if let",
    "peekable",
    "position",
    "rev",
    "while let"
   ],
   "best": "Domet",
   "chosen": [
    "Doubling",
    "Greedy"
   ],
   "time": "O(m + log n)",
   "space": "O(1)",
   "solutions": [
    "Svi dodaci",
    "Tabela zbirova",
    "Domet"
   ],
   "lang": "rust"
  },
  {
   "number": 331,
   "title": "Verify Preorder Serialization of a Binary Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/verify-preorder-serialization-of-a-binary-tree/",
   "page": "problems/leetcode_0331_verify_preorder_serialization/index.html",
   "date": "2026-12-25",
   "card": "stablo",
   "summary": "Da li je tekst ispravan zapis binarnog stabla redom čvor, levo, desno? Stablo se ne pravi.",
   "topics": [
    "Binary tree",
    "Strings"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Counting",
    "Recursion",
    "Recursive descent parsing",
    "Serialization"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "String"
   ],
   "rust": [
    "as_bytes",
    "impl Iterator",
    "Lifetimes",
    "match",
    "push and pop",
    "split"
   ],
   "best": "Broj slobodnih mesta",
   "chosen": [
    "Counting",
    "Serialization"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija",
    "Sažimanje na steku",
    "Broj slobodnih mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 332,
   "title": "Reconstruct Itinerary",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/reconstruct-itinerary/",
   "page": "problems/leetcode_0332_reconstruct_itinerary/index.html",
   "date": "2026-12-25",
   "card": "spajanje-deonica",
   "summary": "Od izmešanih avionskih karata sastavi put sa JFK koji svaku kartu troši tačno jednom, prvi po abecedi.",
   "topics": [
    "Depth-first search",
    "Graph",
    "Lexicographic order"
   ],
   "techniques": [
    "Backtracking",
    "Depth-first search",
    "Eulerian path",
    "Greedy",
    "Sorting"
   ],
   "structures": [
    "Graph",
    "Stack",
    "Vec"
   ],
   "rust": [
    "fold",
    "from_be_bytes and to_be_bytes",
    "Lifetimes",
    "match guards",
    "partition_point",
    "push and pop",
    "while let"
   ],
   "best": "Zapis pri povratku",
   "chosen": [
    "Eulerian path"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Isprobavanje",
    "Pogled unapred",
    "Zapis pri povratku"
   ],
   "lang": "rust"
  },
  {
   "number": 333,
   "title": "Largest BST Subtree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/largest-bst-subtree/",
   "page": "problems/leetcode_0333_largest_bst_subtree/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: u programima se ne traži najveće podstablo pretrage; ono što se iz njega prenosi, da dete roditelju vrati kratak sažetak umesto da se grana pregleda iznova, već je na kartici stablo",
   "summary": "Koliko čvorova ima najveće podstablo binarnog stabla koje je stablo pretrage?",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Brute force",
    "Depth-first search",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Binary tree"
   ],
   "rust": [
    "borrow and borrow_mut",
    "i32::MIN and i32::MAX",
    "if let",
    "let else",
    "? operator",
    "Rc and RefCell"
   ],
   "best": "Rastući deo obilaska",
   "chosen": [
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Provera od vrha",
    "Od dece ka roditelju",
    "Rastući deo obilaska"
   ],
   "lang": "rust"
  },
  {
   "number": 334,
   "title": "Increasing Triplet Subsequence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/increasing-triplet-subsequence/",
   "page": "problems/leetcode_0334_increasing_triplet_subsequence/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: pitanje da li negde postoje tri rastuća broja se u programima skoro ne javlja; kad treba dužina ili sam podniz, to je najduži rastući podniz sa kartice najmanje-premestanja",
   "summary": "Postoje li u nizu tri broja koja strogo rastu, ne obavezno susedna, u jednom prolazu i sa dva broja memorije.",
   "topics": [
    "Array",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Greedy",
    "Longest increasing subsequence"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "enumerate",
    "i32::MIN and i32::MAX",
    "rev",
    "Slice",
    "zip"
   ],
   "best": "Dve granice",
   "chosen": [
    "Greedy",
    "Longest increasing subsequence"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaka sredina",
    "Najveći desno",
    "Dve granice"
   ],
   "lang": "rust"
  },
  {
   "number": 335,
   "title": "Self Crossing",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/self-crossing/",
   "page": "problems/leetcode_0335_self_crossing/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: rešenje važi samo za put koji uvek skreće na istu stranu za 90 stepeni; za pravi izlomljen put (putanja mašine, obris oblasti) treba opšta provera preseka duži iz biblioteke za geometriju",
   "summary": "Put koji posle svake deonice skreće ulevo: da li negde dodirne sopstveni trag.",
   "topics": [
    "Array",
    "Intervals",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Simulation"
   ],
   "structures": [
    "Array",
    "Vec"
   ],
   "rust": [
    "any and all",
    "i64::from",
    "match",
    "Slice"
   ],
   "best": "Dve faze",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaka sa svakom",
    "Tri oblika",
    "Dve faze"
   ],
   "lang": "rust"
  },
  {
   "number": 336,
   "title": "Palindrome Pairs",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/palindrome-pairs/",
   "page": "problems/leetcode_0336_palindrome_pairs/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: parovi reči čiji je spoj palindrom se u programima ne traže; korisni delovi su već na karticama za traženje po ključu i po početku teksta",
   "summary": "Nađi sve parove različitih reči čiji je spoj palindrom, u vremenu srazmernom zbiru dužina.",
   "topics": [
    "Hash table",
    "Palindrome",
    "Strings",
    "Trie"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Manacher's algorithm",
    "Rolling hash",
    "Trie"
   ],
   "structures": [
    "HashMap",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "enumerate",
    "mem::replace",
    "rev",
    "split_at",
    "take_while",
    "zip"
   ],
   "best": "Stablo obrnutih reči",
   "chosen": [
    "Manacher's algorithm",
    "Trie"
   ],
   "time": "O(n · L)",
   "space": "O(n · L)",
   "solutions": [
    "Gruba sila",
    "Mapa obrnutih reči",
    "Kotrljajući heš",
    "Stablo obrnutih reči"
   ],
   "lang": "rust"
  },
  {
   "number": 337,
   "title": "House Robber III",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/house-robber-iii/",
   "page": "problems/leetcode_0337_house_robber_3/index.html",
   "date": "2026-12-25",
   "card": "stablo",
   "summary": "Najveći zbir čvorova binarnog stabla, a da roditelj i dete nikad nisu izabrani zajedno.",
   "topics": [
    "Binary tree",
    "Dynamic programming",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Brute force",
    "DP on trees",
    "Memoization",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "HashMap",
    "Stack"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "into_iter",
    "let else",
    "Rc and RefCell",
    "rev",
    "while let"
   ],
   "best": "Dva zbira",
   "chosen": [
    "Bottom-up tree recursion",
    "DP on trees",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Svaki plan",
    "Pamćenje",
    "Dva zbira",
    "Višak",
    "Niz, pa otpozadi"
   ],
   "lang": "rust"
  },
  {
   "number": 338,
   "title": "Counting Bits",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/counting-bits/",
   "page": "problems/leetcode_0338_counting_bits/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: u programu se za svaki broj zove gotova count_ones, a tabela svih brojeva redom gotovo nikad ne treba",
   "summary": "Za svaki broj od 0 do n koliko jedinica ima u binarnom zapisu, u O(n).",
   "topics": [
    "Array",
    "Binary representation",
    "Bit manipulation",
    "Dynamic programming"
   ],
   "techniques": [
    "Brute force",
    "Carry propagation",
    "Clearing the lowest set bit",
    "Digit by digit",
    "Doubling",
    "Dynamic programming"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "split_at_mut",
    "trailing_zeros and count_ones",
    "with_capacity",
    "zip"
   ],
   "best": "Udvostručavanje",
   "chosen": [
    "Doubling",
    "Dynamic programming"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaki broj posebno",
    "Od prethodnog broja",
    "Od polovine",
    "Udvostručavanje"
   ],
   "lang": "rust"
  },
  {
   "number": 339,
   "title": "Nested List Weight Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/nested-list-weight-sum/",
   "page": "problems/leetcode_0339_nested_list_weight_sum/index.html",
   "date": "2026-12-25",
   "card": "samo vežba: zbir otežan dubinom se u programima retko traži, a obilazak ugnježdenih podataka sa dubinom, i bez rekurzije, već daje walk sa kartice stablo",
   "summary": "Zbir svih brojeva iz ugnježdenog spiska, svaki pomnožen dubinom na kojoj je.",
   "topics": [
    "Depth-first search",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "Level-order traversal",
    "Recursion"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "enum",
    "extend",
    "last_mut",
    "match",
    "push and pop",
    "Slice",
    "while let"
   ],
   "best": "Rekurzija sa dubinom",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Nivo po nivo",
    "Stek otvorenih spiskova",
    "Rekurzija sa dubinom"
   ],
   "lang": "rust"
  },
  {
   "number": 340,
   "title": "Longest Substring with At Most K Distinct Characters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/",
   "page": "problems/leetcode_0340_longest_k_distinct/index.html",
   "date": "2026-12-25",
   "card": "najduzi-deo",
   "summary": "Nađi dužinu najduže podniske sa najviše k različitih znakova (premium).",
   "topics": [
    "Hash table",
    "Sliding window",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "rotate_left and rotate_right",
    "rposition"
   ],
   "best": "Prozor koji se ne skuplja",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Spisak po poslednjem viđenju",
    "Prozor sa brojačima",
    "Prozor koji se ne skuplja"
   ],
   "lang": "rust"
  },
  {
   "number": 341,
   "title": "Flatten Nested List Iterator",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/flatten-nested-list-iterator/",
   "page": "problems/leetcode_0341_flatten_nested_list_iterator/index.html",
   "date": "2026-12-29",
   "card": "stablo",
   "summary": "Iterator koji iz ugnježdenog spiska vraća samo brojeve, redom kojim su zapisani.",
   "topics": [
    "Depth-first search",
    "Recursion",
    "Stack"
   ],
   "techniques": [
    "Auxiliary array",
    "Depth-first search",
    "Lazy evaluation",
    "Recursion"
   ],
   "structures": [
    "Stack",
    "Vec"
   ],
   "rust": [
    "enum",
    "extend",
    "impl and methods",
    "into_iter",
    "match",
    "mem::replace",
    "? operator",
    "push and pop",
    "rev",
    "take",
    "while let"
   ],
   "best": "Stek otvorenih spiskova",
   "chosen": [
    "Depth-first search",
    "Lazy evaluation"
   ],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Sve u jedan niz",
    "Stek stavki",
    "Stek otvorenih spiskova"
   ],
   "lang": "rust"
  },
  {
   "number": 342,
   "title": "Power of Four",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/power-of-four/",
   "page": "problems/leetcode_0342_power_of_four/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: da li je broj stepen četvorke se u programima ne pita; za dvojku, gde se pita, postoji gotova metoda is_power_of_two",
   "summary": "Da li je ceo broj stepen četvorke; dozvoljeni su i nula i negativni.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Bitmask",
    "Clearing the lowest set bit",
    "Digit by digit"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "const",
    "i32::MIN and i32::MAX"
   ],
   "best": "Maska zabranjenih mesta",
   "chosen": [
    "Bitmask",
    "Clearing the lowest set bit"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Deljenje sa 4",
    "Ostatak pri deljenju sa 3",
    "Maska zabranjenih mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 343,
   "title": "Integer Break",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/integer-break/",
   "page": "problems/leetcode_0343_integer_break/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: najveći proizvod delova broja se u programima ne traži; srodan stvaran problem je sečenje materijala na komade sa zadatim cenama, a za njega trojke ne važe, nego samo tabela",
   "summary": "Podeli broj na bar dva sabirka tako da njihov proizvod bude što veći.",
   "topics": [
    "Dynamic programming",
    "Math"
   ],
   "techniques": [
    "Dynamic programming",
    "Fast exponentiation",
    "Greedy"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "pow"
   ],
   "best": "Same trojke",
   "chosen": [
    "Fast exponentiation",
    "Greedy"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Tabela",
    "Jednaki delovi",
    "Same trojke"
   ],
   "lang": "rust"
  },
  {
   "number": 344,
   "title": "Reverse String",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/reverse-string/",
   "page": "problems/leetcode_0344_reverse_string/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: isečci već imaju metodu reverse, a za čitanje otpozadi je dovoljan rev",
   "summary": "Obrni niz znakova u njemu samom, uz O(1) dodatne memorije.",
   "topics": [
    "Array",
    "Strings"
   ],
   "techniques": [
    "Auxiliary array",
    "In-place modification",
    "Recursion",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "mem::swap",
    "rev",
    "Slice patterns",
    "while let"
   ],
   "best": "Dva pokazivača",
   "chosen": [
    "In-place modification",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Drugi niz",
    "Rekurzija",
    "Dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 345,
   "title": "Reverse Vowels of a String",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/reverse-vowels-of-a-string/",
   "page": "problems/leetcode_0345_reverse_vowels_of_a_string/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: obrtanje samo nekih znakova u tekstu se u stvarnim programima ne sreće",
   "summary": "Obrni redosled samoglasnika u tekstu, a ostale znakove ostavi na mestu.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Auxiliary array",
    "Bitmask",
    "In-place modification",
    "Two pointers"
   ],
   "structures": [
    "Bitmask",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "fold",
    "leading_zeros and ilog2",
    "push and pop",
    "String::from_utf8",
    "swap and reverse",
    "trailing_zeros and count_ones"
   ],
   "best": "Maske po 64 znaka",
   "chosen": [
    "Bitmask",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Spisak samoglasnika",
    "Dva pokazivača",
    "Maske po 64 znaka"
   ],
   "lang": "rust"
  },
  {
   "number": 346,
   "title": "Moving Average from Data Stream",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/moving-average-from-data-stream/",
   "page": "problems/leetcode_0346_moving_average_from_data_stream/index.html",
   "date": "2026-12-29",
   "card": "maksimum-u-prozoru",
   "summary": "Brojevi stižu jedan po jedan, a posle svakog se vraća prosek poslednjih k.",
   "topics": [
    "Queue",
    "Sliding window"
   ],
   "techniques": [
    "Brute force",
    "Prefix sums",
    "Sliding window"
   ],
   "structures": [
    "Ring buffer",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "f64",
    "i64::from",
    "impl and methods",
    "mem::replace",
    "sum and product",
    "with_capacity"
   ],
   "best": "Kružni bafer",
   "chosen": [
    "Sliding window"
   ],
   "time": "O(1)",
   "space": "O(k)",
   "solutions": [
    "Saberi ponovo",
    "Prefiksni zbirovi",
    "Red i tekući zbir",
    "Kružni bafer"
   ],
   "lang": "rust"
  },
  {
   "number": 347,
   "title": "Top K Frequent Elements",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/top-k-frequent-elements/",
   "page": "problems/leetcode_0347_top_k_frequent_elements/index.html",
   "date": "2026-12-29",
   "card": "najveci-k",
   "summary": "k brojeva koji se u nizu najčešće javljaju, brže od uređivanja celog niza.",
   "topics": [
    "Array",
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Counting",
    "Direct addressing",
    "Hash table",
    "Quickselect",
    "Sorting",
    "Value buckets"
   ],
   "structures": [
    "BinaryHeap",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "chunk_by",
    "entry",
    "or_default",
    "retain",
    "rev",
    "Reverse",
    "sort_by",
    "truncate"
   ],
   "best": "Dvostruko brojanje",
   "chosen": [
    "Counting",
    "Direct addressing"
   ],
   "time": "O(n + R)",
   "space": "O(n + R)",
   "solutions": [
    "Uređivanje",
    "Gomila od k najčešćih",
    "Kante po broju pojavljivanja",
    "Podela oko k-tog mesta",
    "Dvostruko brojanje"
   ],
   "lang": "rust"
  },
  {
   "number": 348,
   "title": "Design Tic-Tac-Toe",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-tic-tac-toe/",
   "page": "problems/leetcode_0348_design_tic_tac_toe/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: igra na tabli, a ono što je opšte (uz svaku grupu vodi broj, umesto da je posle svake izmene prebrojavaš) je običan brojač po ključu",
   "summary": "Igra iks-oks na tabli n × n: posle svakog poteza odmah reci da li je doneo pobedu.",
   "topics": [
    "Array",
    "Matrix"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Simulation"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "any and all",
    "impl and methods"
   ],
   "best": "Zbir po liniji",
   "chosen": [
    "Counting"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Provera cele table",
    "Linije kroz poslednje polje",
    "Zbir po liniji"
   ],
   "lang": "rust"
  },
  {
   "number": 349,
   "title": "Intersection of Two Arrays",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/intersection-of-two-arrays/",
   "page": "problems/leetcode_0349_intersection_of_two_arrays/index.html",
   "date": "2026-12-29",
   "card": "uparivanje-po-kljucu",
   "summary": "Brojevi koji postoje u oba niza, svaki samo jednom.",
   "topics": [
    "Array",
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Clearing the lowest set bit",
    "Direct addressing",
    "Hash table",
    "Read and write pointers",
    "Set intersection",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Array",
    "Bitmask",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "dedup",
    "match",
    "Ordering",
    "trailing_zeros and count_ones",
    "truncate",
    "zip"
   ],
   "best": "Tabela oznaka",
   "chosen": [
    "Direct addressing",
    "Read and write pointers",
    "Set intersection"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Uredi, pa dva pokazivača",
    "Heš skup",
    "Skup bitova",
    "Tabela oznaka"
   ],
   "lang": "rust"
  },
  {
   "number": 350,
   "title": "Intersection of Two Arrays II",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/intersection-of-two-arrays-ii/",
   "page": "problems/leetcode_0350_intersection_of_two_arrays_2/index.html",
   "date": "2026-12-29",
   "card": "grupisanje",
   "summary": "Zajednički brojevi dva niza, svaki onoliko puta koliko može da se upari.",
   "topics": [
    "Array",
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Exponential search",
    "Hash table",
    "Read and write pointers",
    "Set intersection",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Array",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "get",
    "if let",
    "mem::swap",
    "or_default",
    "Ordering",
    "partition_point",
    "position",
    "swap_remove",
    "truncate"
   ],
   "best": "Tabela brojača",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Read and write pointers",
    "Set intersection"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Precrtavanje",
    "Uredi, pa dva pokazivača",
    "Skokovi kroz duži niz",
    "Mapa brojača",
    "Tabela brojača"
   ],
   "lang": "rust"
  },
  {
   "number": 351,
   "title": "Android Unlock Patterns",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/android-unlock-patterns/",
   "page": "problems/leetcode_0351_android_unlock_patterns/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: brojanje uzoraka na maloj mreži je zagonetka; stanje „skup obavljenog i poslednje mesto“ vredi za obilazak više mesta, ali tamo se traži najjeftiniji put, a ne broj puteva",
   "summary": "Koliko uzoraka na mreži 3 × 3 spaja od m do n tačaka, a ne preskače nijednu slobodnu.",
   "topics": [
    "Bit manipulation",
    "Dynamic programming",
    "Permutations",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Bitmask DP",
    "Gosper's hack",
    "Symmetry"
   ],
   "structures": [
    "Array",
    "Bitmask"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "is_some_and and is_none_or",
    "sum and product",
    "trailing_zeros and count_ones",
    "wrapping_neg"
   ],
   "best": "Skup i poslednja tačka",
   "chosen": [
    "Bitmask",
    "Bitmask DP",
    "Gosper's hack",
    "Symmetry"
   ],
   "time": "O(k² · 2ᵏ)",
   "space": "O(k · 2ᵏ)",
   "solutions": [
    "Vraćanje unazad",
    "Simetrija",
    "Skup i poslednja tačka"
   ],
   "lang": "rust"
  },
  {
   "number": 352,
   "title": "Data Stream as Disjoint Intervals",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/data-stream-as-disjoint-intervals/",
   "page": "problems/leetcode_0352_data_stream_as_disjoint_intervals/index.html",
   "date": "2026-12-29",
   "card": "spajanje-opsega",
   "summary": "Brojevi stižu jedan po jedan, a na zahtev se svi viđeni vraćaju kao uređen spisak razdvojenih opsega.",
   "topics": [
    "Binary search",
    "Intervals"
   ],
   "techniques": [
    "Binary search",
    "Clearing the lowest set bit",
    "Direct addressing",
    "Grouping consecutive runs",
    "XOR"
   ],
   "structures": [
    "Bitmask",
    "BTreeMap",
    "BTreeSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "Default",
    "if let",
    "impl and methods",
    "last_mut",
    "match guards",
    "partition_point",
    "trailing_zeros and count_ones",
    "Vec::insert",
    "Vec::remove"
   ],
   "best": "Tabela bitova",
   "chosen": [
    "Clearing the lowest set bit",
    "Direct addressing",
    "XOR"
   ],
   "time": "O(R)",
   "space": "O(R)",
   "solutions": [
    "Uređen skup brojeva",
    "Uređen niz opsega",
    "Uređena mapa početak → kraj",
    "Tabela bitova"
   ],
   "lang": "rust"
  },
  {
   "number": 353,
   "title": "Design Snake Game",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-snake-game/",
   "page": "problems/leetcode_0353_design_snake_game/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: igra na tabli, a ono što je opšte (red za redosled i skup za pitanje da li je nešto unutra) je običan par gotovih struktura",
   "summary": "Zmija se kreće po tabli i raste kad pojede hranu: posle svakog poteza vrati rezultat ili −1 za kraj.",
   "topics": [
    "Array",
    "Hash table",
    "Matrix",
    "Queue"
   ],
   "techniques": [
    "Bit packing",
    "Direct addressing",
    "Hash table",
    "Simulation"
   ],
   "structures": [
    "Bitmask",
    "HashSet",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "Bit shifts",
    "Hasher and BuildHasherDefault",
    "if let",
    "impl and methods",
    "is_some_and and is_none_or",
    "match"
   ],
   "best": "Red i heš skup",
   "chosen": [
    "Hash table",
    "Simulation"
   ],
   "time": "O(1)",
   "space": "O(k)",
   "solutions": [
    "Prolaz kroz red",
    "Red i heš skup",
    "Red i tabela bitova"
   ],
   "lang": "rust"
  },
  {
   "number": 354,
   "title": "Russian Doll Envelopes",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/russian-doll-envelopes/",
   "page": "problems/leetcode_0354_russian_doll_envelopes/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: slaganje po dve mere odjednom se u programima retko sreće, a sam najduži rastući podniz je na kartici najmanje-premestanja",
   "summary": "Koliko najviše koverti može da stane jedna u drugu, ako unutrašnja mora da bude i uža i niža.",
   "topics": [
    "Binary search",
    "Dynamic programming",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Dynamic programming",
    "Fenwick tree",
    "Longest increasing subsequence",
    "Sorting"
   ],
   "structures": [
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "chunk_by",
    "fold",
    "partition_point",
    "Reverse",
    "sort_unstable_by_key",
    "with_capacity",
    "wrapping_neg",
    "zip"
   ],
   "best": "Uređivanje i repovi",
   "chosen": [
    "Binary search",
    "Longest increasing subsequence",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Tabela po spoljnoj koverti",
    "Fenvikovo stablo po visini",
    "Uređivanje i repovi"
   ],
   "lang": "rust"
  },
  {
   "number": 355,
   "title": "Design Twitter",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-twitter/",
   "page": "problems/leetcode_0355_design_twitter/index.html",
   "date": "2026-12-29",
   "card": "spajanje-uredjenih",
   "summary": "Korisnici objavljuju i prate jedni druge: vrati deset najnovijih objava korisnika i onih koje prati.",
   "topics": [
    "Hash table",
    "Sorting"
   ],
   "techniques": [
    "Merging sorted arrays",
    "Simulation",
    "Sorting"
   ],
   "structures": [
    "BinaryHeap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "chain",
    "impl and methods",
    "let else",
    "rev",
    "sort_by",
    "split_first and split_last",
    "take",
    "Vec::drain"
   ],
   "best": "Spajanje gomilom",
   "chosen": [
    "Merging sorted arrays"
   ],
   "time": "O(k)",
   "space": "O(n)",
   "solutions": [
    "Skupi pa uredi",
    "Jedan dnevnik, od kraja",
    "Spajanje gomilom",
    "Gotovi pregledi"
   ],
   "lang": "rust"
  },
  {
   "number": 356,
   "title": "Line Reflection",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/line-reflection/",
   "page": "problems/leetcode_0356_line_reflection/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: provera simetrije skupa tačaka se retko sreće; koristan deo, pitanje da li uz svaki zapis postoji njegov par, već je na kartici uparivanje-po-kljucu",
   "summary": "Da li postoji uspravna prava oko koje se skup tačaka preslika u samog sebe.",
   "topics": [
    "Array",
    "Hash table",
    "Math",
    "Sorting"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Hash table",
    "Sorting",
    "Symmetry",
    "Two pointers"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "chunk_by",
    "dedup",
    "i64::from",
    "rev",
    "zip"
   ],
   "best": "Uređeni redovi",
   "chosen": [
    "Bit packing",
    "Sorting",
    "Two pointers"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređeni redovi",
    "Heš skup"
   ],
   "lang": "rust"
  },
  {
   "number": 357,
   "title": "Count Numbers with Unique Digits",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/count-numbers-with-unique-digits/",
   "page": "problems/leetcode_0357_count_numbers_with_unique_digits/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: brojevi bez ponovljene cifre su zagonetka; koliko ima šifara bez ponavljanja je jedan proizvod, bez algoritma",
   "summary": "Koliko brojeva manjih od 10ⁿ nema nijednu cifru dvaput.",
   "topics": [
    "Math",
    "Permutations",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Counting"
   ],
   "structures": [
    "Bitmask"
   ],
   "rust": [
    "Bit shifts",
    "pow"
   ],
   "best": "Brojanje po dužini",
   "chosen": [
    "Counting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Vraćanje unazad",
    "Brojanje po dužini"
   ],
   "lang": "rust"
  },
  {
   "number": 358,
   "title": "Rearrange String k Distance Apart",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/rearrange-string-k-distance-apart/",
   "page": "problems/leetcode_0358_rearrange_string_k_distance_apart/index.html",
   "date": "2026-12-29",
   "card": "razmak-istih-poslova",
   "summary": "Premesti slova tako da su dva ista bar k mesta jedno od drugog, ili utvrdi da to ne može.",
   "topics": [
    "Hash table",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Counting",
    "Greedy",
    "Task scheduling"
   ],
   "structures": [
    "Array",
    "BinaryHeap",
    "String",
    "VecDeque"
   ],
   "rust": [
    "BinaryHeap",
    "let else",
    "max_by_key",
    "String::from_utf8",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Blokovi po najčešćem slovu",
   "chosen": [
    "Counting",
    "Greedy",
    "Task scheduling"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Najbolje slovo u svakom koraku",
    "Gomila i red čekanja",
    "Blokovi po najčešćem slovu"
   ],
   "lang": "rust"
  },
  {
   "number": 359,
   "title": "Logger Rate Limiter",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/logger-rate-limiter/",
   "page": "problems/leetcode_0359_logger_rate_limiter/index.html",
   "date": "2026-12-29",
   "card": "bez-duplikata",
   "summary": "Tok poruka sa vremenima: ista poruka sme da se ispiše najviše jednom u deset sekundi.",
   "topics": [
    "Hash table",
    "Queue",
    "Sliding window"
   ],
   "techniques": [
    "Hash table",
    "Sliding window"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "any and all",
    "entry",
    "impl and methods",
    "let else",
    "mem::swap",
    "or_default",
    "Rc and RefCell",
    "take_while",
    "while let"
   ],
   "best": "Dve mape koje se smenjuju",
   "chosen": [
    "Hash table"
   ],
   "time": "O(1)",
   "space": "O(k)",
   "solutions": [
    "Dnevnik unazad",
    "Mapa sledećeg dozvoljenog",
    "Red i skup",
    "Dve mape koje se smenjuju"
   ],
   "lang": "rust"
  },
  {
   "number": 360,
   "title": "Sort Transformed Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sort-transformed-array/",
   "page": "problems/leetcode_0360_sort_transformed_array/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: za do nekoliko stotina vrednosti je dovoljno izračunati i urediti, a spajanje dva uređena izvora je već na kartici spajanje-uredjenih",
   "summary": "Vrednosti ax² + bx + c za uređen niz, opet uređene, bez uređivanja.",
   "topics": [
    "Array",
    "Math",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Merging sorted arrays",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "extend",
    "partition_point",
    "peekable",
    "rev",
    "with_capacity"
   ],
   "best": "Dva pokazivača od krajeva",
   "chosen": [
    "Merging sorted arrays",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Izračunaj i uredi",
    "Od temena ka krajevima",
    "Dva pokazivača od krajeva"
   ],
   "lang": "rust"
  },
  {
   "number": 361,
   "title": "Bomb Enemy",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/bomb-enemy/",
   "page": "problems/leetcode_0361_bomb_enemy/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: broj viđenih stavki u redu i koloni do prepreke se u stvarnim programima retko traži; korisna misao, da se isti dodatak svima sme odložiti do kraja grupe, objašnjena je na stranici",
   "summary": "Najviše neprijatelja koji se sa jednog praznog polja table vide u redu i koloni, do prvog zida.",
   "topics": [
    "Dynamic programming",
    "Matrix"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Grouping consecutive runs",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "fold",
    "i32::MIN and i32::MAX",
    "impl Iterator",
    "match",
    "rev",
    "Slice",
    "split",
    "take_while",
    "zip"
   ],
   "best": "Zatvaranje kolone",
   "chosen": [
    "Grouping consecutive runs",
    "Rolling array"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Četiri prolaza",
    "Jedan prolaz",
    "Zatvaranje kolone"
   ],
   "lang": "rust"
  },
  {
   "number": 362,
   "title": "Design Hit Counter",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-hit-counter/",
   "page": "problems/leetcode_0362_design_hit_counter/index.html",
   "date": "2026-12-29",
   "card": "maksimum-u-prozoru",
   "summary": "Brojač koji u svakom trenutku kaže koliko je pogodaka bilo u poslednjih 300 sekundi. Premium zadatak.",
   "topics": [
    "Queue",
    "Sliding window"
   ],
   "techniques": [
    "Direct addressing",
    "Grouping consecutive runs",
    "Sliding window"
   ],
   "structures": [
    "Ring buffer",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "Default",
    "impl and methods",
    "is_some_and and is_none_or",
    "match guards",
    "sum and product",
    "while let"
   ],
   "best": "Red parova i tekući zbir",
   "chosen": [
    "Grouping consecutive runs",
    "Sliding window"
   ],
   "time": "O(1)",
   "space": "O(w)",
   "solutions": [
    "Red svih pogodaka",
    "Red parova i tekući zbir",
    "Kružni bafer od 300 mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 363,
   "title": "Max Sum of Rectangle No Larger Than K",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/",
   "page": "problems/leetcode_0363_max_sum_of_rectangle_no_larger_than_k/index.html",
   "date": "2026-12-29",
   "card": "zbir-dela-niza",
   "summary": "Najveći zbir pravougaonika u tabeli koji ne prelazi zadatu granicu.",
   "topics": [
    "Array",
    "Matrix",
    "Subsequence and subarray"
   ],
   "techniques": [
    "2D prefix sums",
    "Brute force",
    "Inclusion-exclusion",
    "Kadane's algorithm",
    "Matrix transpose",
    "Merge sort",
    "Prefix sums",
    "Two pointers"
   ],
   "structures": [
    "BTreeSet",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "chunks",
    "enumerate",
    "i32::MIN and i32::MAX",
    "split_at",
    "with_capacity",
    "zip"
   ],
   "best": "Kadane, pa spajanje",
   "chosen": [
    "Kadane's algorithm",
    "Merge sort",
    "Prefix sums",
    "Two pointers"
   ],
   "time": "O(m² · n log n)",
   "space": "O(m · n)",
   "solutions": [
    "Svi pravougaonici",
    "Sabijanje i uređen skup",
    "Kadane, pa spajanje"
   ],
   "lang": "rust"
  },
  {
   "number": 364,
   "title": "Nested List Weight Sum II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/nested-list-weight-sum-ii/",
   "page": "problems/leetcode_0364_nested_list_weight_sum_2/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: zbir otežan rastojanjem od najdubljeg broja se u programima ne traži, a obilazak ugnježdenih podataka sa dubinom već daje walk sa kartice stablo",
   "summary": "Zbir svih brojeva iz ugnježdenog spiska, gde najdublji vrede jedan put, a svaki nivo iznad po jedan više.",
   "topics": [
    "Depth-first search",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "Level-order traversal",
    "Prefix sums",
    "Recursion",
    "Repeated passes"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Default",
    "enum",
    "extend",
    "match",
    "Slice"
   ],
   "best": "Zbir, otežan zbir i dubina",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Prvo dubina, pa zbir",
    "Zbir koji se dodaje iznova",
    "Zbir, otežan zbir i dubina"
   ],
   "lang": "rust"
  },
  {
   "number": 365,
   "title": "Water and Jug Problem",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/water-and-jug-problem/",
   "page": "problems/leetcode_0365_water_and_jug_problem/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: merenje sa dva suda se u programima ne sreće; pretraga po stanjima je već na kartici najmanje-koraka, a delilac je nekoliko redova sa stranice pojma Greatest common divisor",
   "summary": "Da li se sa dva suda bez oznaka može izmeriti tačno zadata količina vode.",
   "topics": [
    "Graph",
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Bezout's identity",
    "Breadth-first search",
    "Greatest common divisor",
    "Simulation"
   ],
   "structures": [
    "HashSet",
    "VecDeque"
   ],
   "rust": [
    "while let"
   ],
   "best": "Najveći zajednički delilac",
   "chosen": [
    "Bezout's identity",
    "Greatest common divisor"
   ],
   "time": "O(log min(m, n))",
   "space": "O(1)",
   "solutions": [
    "Pretraga stanja u širinu",
    "Presipanje u jednom smeru",
    "Najveći zajednički delilac"
   ],
   "lang": "rust"
  },
  {
   "number": 366,
   "title": "Find Leaves of Binary Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-leaves-of-binary-tree/",
   "page": "problems/leetcode_0366_find_leaves_of_binary_tree/index.html",
   "date": "2026-12-29",
   "card": "stablo",
   "summary": "Skidaj listove binarnog stabla krug po krug i vrati vrednosti po krugovima.",
   "topics": [
    "Binary tree",
    "Depth-first search",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Kahn's algorithm",
    "Leaf peeling",
    "Level-order traversal",
    "Recursion",
    "Simulation"
   ],
   "structures": [
    "Binary tree",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "let else",
    "&mut Option",
    "push and pop",
    "Rc and RefCell"
   ],
   "best": "Visina čvora od dna",
   "chosen": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Skidanje krug po krug",
    "Brojači dece",
    "Visina čvora od dna"
   ],
   "lang": "rust"
  },
  {
   "number": 367,
   "title": "Valid Perfect Square",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-perfect-square/",
   "page": "problems/leetcode_0367_valid_perfect_square/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: u programu je to isqrt i jedno množenje; ceo deo korena je u standardnoj biblioteci",
   "summary": "Da li je pozitivan ceo broj kvadrat nekog celog broja, bez gotove funkcije za koren.",
   "topics": [
    "Binary search",
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Arithmetic series",
    "Binary search",
    "Bitmask",
    "Newton's method"
   ],
   "structures": [
    "Bitmask"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "leading_zeros and ilog2",
    "match",
    "Ordering"
   ],
   "best": "Ostatak i Njutnova metoda",
   "chosen": [
    "Newton's method"
   ],
   "time": "O(log log n)",
   "space": "O(1)",
   "solutions": [
    "Neparni sabirci",
    "Binarna pretraga",
    "Ostatak i Njutnova metoda"
   ],
   "lang": "rust"
  },
  {
   "number": 368,
   "title": "Largest Divisible Subset",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/largest-divisible-subset/",
   "page": "problems/leetcode_0368_largest_divisible_subset/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: najveći skup međusobno deljivih brojeva se u programima ne traži; najduži lanac po uslovu koji se prenosi je isti postupak kao na kartici najmanje-premestanja",
   "summary": "Najveći skup brojeva u kom u svakom paru jedan deli drugi.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Math",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Dynamic programming",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "is_some_and and is_none_or",
    "let else",
    "max_by_key",
    "position",
    "push and pop",
    "rev",
    "take_while"
   ],
   "best": "Grupe po dužini lanca",
   "chosen": [
    "Dynamic programming",
    "Sorting"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Svi lanci",
    "Tabela po poslednjem članu",
    "Grupe po dužini lanca"
   ],
   "lang": "rust"
  },
  {
   "number": 369,
   "title": "Plus One Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/plus-one-linked-list/",
   "page": "problems/leetcode_0369_plus_one_linked_list/index.html",
   "date": "2026-12-29",
   "card": "samo vežba: velike brojeve uvećava gotova biblioteka, a cifre se u programu ne drže u povezanoj listi",
   "summary": "Dodaj jedan broju čije su cifre u povezanoj listi, od najviše ka najnižoj.",
   "topics": [
    "Linked list",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Carry propagation",
    "Dummy head node",
    "In-place modification",
    "Recursion",
    "Reversing a linked list"
   ],
   "structures": [
    "Linked list"
   ],
   "rust": [
    "as_deref_mut",
    "as_mut and as_ref",
    "get_or_insert_with",
    "is_some_and and is_none_or",
    "let else",
    "&mut Option",
    "Option<Box<T>>",
    "take",
    "while let"
   ],
   "best": "Poslednja cifra koja nije 9",
   "chosen": [
    "Carry propagation",
    "Dummy head node",
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Dva obrtanja",
    "Rekurzija",
    "Poslednja cifra koja nije 9"
   ],
   "lang": "rust"
  },
  {
   "number": 370,
   "title": "Range Addition",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/range-addition/",
   "page": "problems/leetcode_0370_range_addition/index.html",
   "date": "2026-12-29",
   "card": "najvece-istovremeno",
   "summary": "Niz nula posle mnogo naredbi oblika „od mesta a do mesta b dodaj v“.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Brute force",
    "Difference array",
    "Fenwick tree",
    "In-place modification",
    "Prefix sums",
    "Sorting",
    "Sweep line"
   ],
   "structures": [
    "Array",
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "get",
    "if let",
    "impl and methods",
    "resize",
    "Slice",
    "sort_unstable_by_key",
    "with_capacity",
    "wrapping_neg"
   ],
   "best": "Niz razlika",
   "chosen": [
    "Difference array",
    "In-place modification",
    "Prefix sums"
   ],
   "time": "O(n + k)",
   "space": "O(1)",
   "solutions": [
    "Doslovno",
    "Fenwick tree",
    "Uređeni događaji",
    "Niz razlika"
   ],
   "lang": "rust"
  },
  {
   "number": 371,
   "title": "Sum of Two Integers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sum-of-two-integers/",
   "page": "problems/leetcode_0371_sum_of_two_integers/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: sabiranje je jedna naredba procesora; za zbir preko granice tipa postoje checked_add i wrapping_add",
   "summary": "Saberi dva cela broja bez operatora + i −.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Math"
   ],
   "techniques": [
    "Carry propagation",
    "Digit by digit",
    "Doubling",
    "XOR"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts"
   ],
   "best": "Prenos unapred",
   "chosen": [
    "Carry propagation",
    "Doubling",
    "XOR"
   ],
   "time": "O(log w)",
   "space": "O(1)",
   "solutions": [
    "Mesto po mesto",
    "XOR i prenos u petlji",
    "Prenos unapred"
   ],
   "lang": "rust"
  },
  {
   "number": 372,
   "title": "Super Pow",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/super-pow/",
   "page": "problems/leetcode_0372_super_pow/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ostatak ogromnog stepena se sreće uglavnom u šifrovanju, a tamo se koristi proverena biblioteka",
   "summary": "Nađi ostatak pri deljenju sa 1337 za a na b, kad je izložilac b zadat kao niz do 2000 cifara.",
   "topics": [
    "Math",
    "Modular arithmetic"
   ],
   "techniques": [
    "Brute force",
    "Cycle and stride",
    "Digit by digit",
    "Euler's theorem",
    "Fast exponentiation"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "const",
    "fold"
   ],
   "best": "Svođenje izložioca",
   "chosen": [
    "Digit by digit",
    "Euler's theorem",
    "Fast exponentiation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Množenje redom",
    "Kvadriranje po cifri",
    "Krug ostataka",
    "Svođenje izložioca"
   ],
   "lang": "rust"
  },
  {
   "number": 373,
   "title": "Find K Pairs with Smallest Sums",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/",
   "page": "problems/leetcode_0373_find_k_pairs_with_smallest_sums/index.html",
   "date": "2026-12-30",
   "card": "najveci-k",
   "summary": "Od svih parova iz dva uređena niza vrati k sa najmanjim zbirom, a da se parovi ne nabroje svi.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Binary search on the answer",
    "Brute force",
    "Merging sorted arrays",
    "Pruning",
    "Quickselect",
    "Staircase search"
   ],
   "structures": [
    "BinaryHeap",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "i64::from",
    "let else",
    "partition_point",
    "Reverse",
    "take",
    "take_while",
    "truncate"
   ],
   "best": "Gomila",
   "chosen": [
    "Merging sorted arrays"
   ],
   "time": "O(k log k)",
   "space": "O(k)",
   "solutions": [
    "Svi parovi",
    "Samo kandidati",
    "Gomila",
    "Pretraga po zbiru"
   ],
   "lang": "rust"
  },
  {
   "number": 374,
   "title": "Guess Number Higher or Lower",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/guess-number-higher-or-lower/",
   "page": "problems/leetcode_0374_guess_number_higher_or_lower/index.html",
   "date": "2026-12-30",
   "card": "prva-promena-odgovora",
   "summary": "Nađi zamišljen broj uz odgovore „manji“, „veći“ i „tačno“; zašto je polovljenje bolje od deljenja na tri dela.",
   "topics": [
    "Binary search"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Divide and conquer"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "impl Fn",
    "match"
   ],
   "best": "Polovljenje",
   "chosen": [
    "Binary search"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom",
    "Polovljenje",
    "Tri dela"
   ],
   "lang": "rust"
  },
  {
   "number": 375,
   "title": "Guess Number Higher or Lower II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/guess-number-higher-or-lower-ii/",
   "page": "problems/leetcode_0375_guess_number_higher_or_lower_2/index.html",
   "date": "2026-12-30",
   "card": "prva-promena-odgovora",
   "summary": "Najmanje novca sa kojim se broj sigurno pogađa, kad promašaj košta koliko i pitani broj.",
   "topics": [
    "Dynamic programming",
    "Game theory",
    "Math"
   ],
   "techniques": [
    "Interval DP",
    "Minimax",
    "Monotonic queue",
    "Recursion"
   ],
   "structures": [
    "Matrix",
    "VecDeque"
   ],
   "rust": [
    "is_some_and and is_none_or",
    "rev"
   ],
   "best": "Granica i monotoni red",
   "chosen": [
    "Interval DP",
    "Minimax",
    "Monotonic queue"
   ],
   "time": "O(n²)",
   "space": "O(n²)",
   "solutions": [
    "Rekurzija",
    "Tabela po delovima",
    "Granica i monotoni red"
   ],
   "lang": "rust"
  },
  {
   "number": 376,
   "title": "Wiggle Subsequence",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/wiggle-subsequence/",
   "page": "problems/leetcode_0376_wiggle_subsequence/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: traži se samo dužina naizmeničnog podniza; prave serije imaju šum, pa se promene smera broje tek uz prag, a to je drugi zadatak",
   "summary": "Najduži podniz u kom se penjanja i spuštanja smenjuju.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Dynamic programming",
    "Greedy",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "Ordering",
    "windows"
   ],
   "best": "Dva broja, up i down",
   "chosen": [
    "Dynamic programming",
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Dve tabele",
    "Dva broja, up i down",
    "Vrhovi i doline"
   ],
   "lang": "rust"
  },
  {
   "number": 377,
   "title": "Combination Sum IV",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/combination-sum-iv/",
   "page": "problems/leetcode_0377_combination_sum_4/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Koliko rasporeda datih brojeva, sa ponavljanjem, ima zadat zbir; redosled se broji.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Backtracking",
    "Dynamic programming",
    "Memoization"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "get",
    "if let",
    "let else",
    "wrapping_add"
   ],
   "best": "Tabela po zbiru",
   "chosen": [
    "Dynamic programming"
   ],
   "time": "O(k · n)",
   "space": "O(n)",
   "solutions": [
    "Vraćanje unazad",
    "Rekurzija sa pamćenjem",
    "Tabela po zbiru"
   ],
   "lang": "rust"
  },
  {
   "number": 378,
   "title": "Kth Smallest Element in a Sorted Matrix",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/",
   "page": "problems/leetcode_0378_kth_smallest_element_in_a_sorted_matrix/index.html",
   "date": "2026-12-30",
   "card": "najveci-k",
   "summary": "Koji je k-ti broj po veličini u tabeli čiji redovi i kolone rastu, uz manje memorije od same tabele?",
   "topics": [
    "Matrix",
    "Sorting"
   ],
   "techniques": [
    "Binary search on the answer",
    "Merging sorted arrays",
    "Quickselect",
    "Staircase search"
   ],
   "structures": [
    "BinaryHeap",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "BinaryHeap",
    "get",
    "if let",
    "join and concat",
    "Reverse"
   ],
   "best": "Pretraga po vrednosti",
   "chosen": [
    "Binary search on the answer",
    "Staircase search"
   ],
   "time": "O(n log W)",
   "space": "O(1)",
   "solutions": [
    "Sve u jedan niz",
    "Gomila",
    "Pretraga po vrednosti"
   ],
   "lang": "rust"
  },
  {
   "number": 379,
   "title": "Design Phone Directory",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/design-phone-directory/",
   "page": "problems/leetcode_0379_design_phone_directory/index.html",
   "date": "2026-12-30",
   "card": "slobodan-broj",
   "summary": "Izdaj bilo koji slobodan broj, proveri da li je broj slobodan i primi vraćen.",
   "topics": [
    "Array",
    "Linked list",
    "Queue"
   ],
   "techniques": [
    "Bitmask",
    "Direct addressing",
    "Free list"
   ],
   "structures": [
    "Bitmask",
    "Linked list",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "Bit shifts",
    "impl and methods",
    "let else",
    "mem::replace",
    "position",
    "trailing_zeros and count_ones"
   ],
   "best": "Spisak slobodnih u samom nizu",
   "chosen": [
    "Direct addressing",
    "Free list"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Pregled niza oznaka",
    "Red slobodnih i oznake",
    "Spisak slobodnih u samom nizu",
    "Bitovi u spratovima"
   ],
   "lang": "rust"
  },
  {
   "number": 380,
   "title": "Insert Delete GetRandom O(1)",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/insert-delete-getrandom-o1/",
   "page": "problems/leetcode_0380_insert_delete_getrandom_o1/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Skup u kom su dodavanje, izbacivanje i izvlačenje slučajnog člana O(1).",
   "topics": [
    "Array",
    "Hash table",
    "Random numbers"
   ],
   "techniques": [
    "Brute force",
    "Hash table"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Default",
    "entry",
    "if let",
    "impl and methods",
    "let else",
    "position",
    "swap_remove",
    "wrapping_add",
    "wrapping_neg"
   ],
   "best": "Niz i mapa mesta",
   "chosen": [
    "Hash table"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Samo heš skup",
    "Samo niz",
    "Niz i mapa mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 381,
   "title": "Insert Delete GetRandom O(1) - Duplicates allowed",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/insert-delete-getrandom-o1-duplicates-allowed/",
   "page": "problems/leetcode_0381_insert_delete_getrandom_o1_duplicates_allowed/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Zbirka sa ponavljanjem u kojoj su dodavanje, izbacivanje i izvlačenje O(1), a šansa je srazmerna broju primeraka.",
   "topics": [
    "Array",
    "Hash table",
    "Random numbers"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Hash table"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Default",
    "entry",
    "get",
    "if let",
    "impl and methods",
    "let else",
    "or_default",
    "position",
    "push and pop",
    "swap_remove"
   ],
   "best": "Niz i spisak mesta, sa vezom nazad",
   "chosen": [
    "Hash table"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Samo niz",
    "Broj i koliko ga puta ima",
    "Niz i skup mesta za svaki broj",
    "Niz i spisak mesta, sa vezom nazad"
   ],
   "lang": "rust"
  },
  {
   "number": 382,
   "title": "Linked List Random Node",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/linked-list-random-node/",
   "page": "problems/leetcode_0382_linked_list_random_node/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Vrednost slučajnog čvora povezane liste, svaki sa istom šansom, i kad se dužina ne zna.",
   "topics": [
    "Linked list",
    "Math",
    "Random numbers"
   ],
   "techniques": [
    "Auxiliary array",
    "Counting",
    "Reservoir sampling"
   ],
   "structures": [
    "Linked list",
    "Vec"
   ],
   "rust": [
    "as_mut and as_ref",
    "impl and methods",
    "Option<Box<T>>",
    "while let",
    "wrapping_add",
    "wrapping_neg"
   ],
   "best": "Prepis u niz",
   "chosen": [
    "Auxiliary array"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Prepis u niz",
    "Prebroj, pa hodaj do izabranog",
    "Reservoir sampling"
   ],
   "lang": "rust"
  },
  {
   "number": 383,
   "title": "Ransom Note",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/ransom-note/",
   "page": "problems/leetcode_0383_ransom_note/index.html",
   "date": "2026-12-30",
   "card": "grupisanje",
   "summary": "Da li se poruka može sastaviti od slova drugog teksta, svako upotrebljeno jednom.",
   "topics": [
    "Hash table",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "get",
    "match",
    "position",
    "swap_remove"
   ],
   "best": "Brojači izvora",
   "chosen": [
    "Counting",
    "Direct addressing"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Precrtavanje",
    "Sortiranje",
    "Brojači izvora",
    "Brojači poruke"
   ],
   "lang": "rust"
  },
  {
   "number": 384,
   "title": "Shuffle an Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/shuffle-an-array/",
   "page": "problems/leetcode_0384_shuffle_an_array/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Slučajan raspored niza, tako da je svih n! rasporeda jednako verovatno.",
   "topics": [
    "Array",
    "Math",
    "Permutations",
    "Random numbers"
   ],
   "techniques": [
    "Fisher-Yates shuffle",
    "Simulation",
    "Sorting"
   ],
   "structures": [
    "Array",
    "Vec"
   ],
   "rust": [
    "clone",
    "impl and methods",
    "into_iter",
    "sort_unstable_by_key",
    "swap and reverse",
    "Vec::remove",
    "wrapping_add"
   ],
   "best": "Fišer-Jejtsovo mešanje",
   "chosen": [
    "Fisher-Yates shuffle"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Izvlačenje iz spiska",
    "Uređivanje po slučajnom ključu",
    "Fišer-Jejtsovo mešanje"
   ],
   "lang": "rust"
  },
  {
   "number": 385,
   "title": "Mini Parser",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/mini-parser/",
   "page": "problems/leetcode_0385_mini_parser/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ovakav zapis je ispravan JSON, pa ga čita gotova biblioteka; za proveru zagrada je kartica ugnjezdjenost, a za čuvanje dubokog stabla kartica stablo",
   "summary": "Od teksta sa uglastim zagradama napravi ugnježden spisak brojeva i spiskova koji on opisuje.",
   "topics": [
    "Recursion",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Divide and conquer",
    "Recursion",
    "Recursive descent parsing",
    "Serialization"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "enum",
    "let else",
    "match",
    "matches!",
    "match guards",
    "mem::replace",
    "mem::take",
    "parse",
    "push and pop",
    "strip_prefix"
   ],
   "best": "Stek otvorenih spiskova",
   "chosen": [
    "Recursive descent parsing"
   ],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Sečenje, pa rekurzija",
    "Rekurzija sa zajedničkim mestom",
    "Stek otvorenih spiskova"
   ],
   "lang": "rust"
  },
  {
   "number": 386,
   "title": "Lexicographical Numbers",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/lexicographical-numbers/",
   "page": "problems/leetcode_0386_lexicographical_numbers/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: u programima se obično traži obrnuto, da slika2 bude ispred slika10; kad treba baš redosled teksta, daje ga obično uređivanje tekstova",
   "summary": "Brojevi od 1 do n poređani kao reči u rečniku, u O(n) i bez dodatne memorije.",
   "topics": [
    "Depth-first search",
    "Lexicographic order",
    "Trie"
   ],
   "techniques": [
    "Depth-first search",
    "Lexicographic order",
    "Recursion",
    "Sorting",
    "Tree traversal"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "extend",
    "parse",
    "with_capacity"
   ],
   "best": "Sledeći iz prethodnog",
   "chosen": [
    "Lexicographic order",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uređivanje tekstova",
    "Stablo cifara",
    "Sledeći iz prethodnog"
   ],
   "lang": "rust"
  },
  {
   "number": 387,
   "title": "First Unique Character in a String",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/first-unique-character-in-a-string/",
   "page": "problems/leetcode_0387_first_unique_character/index.html",
   "date": "2026-12-30",
   "card": "grupisanje",
   "summary": "Mesto prvog slova koje se u tekstu javlja tačno jednom, ili −1.",
   "topics": [
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "const",
    "enumerate",
    "let else",
    "str::find"
   ],
   "best": "Slovo po slovo, sa oba kraja",
   "chosen": [],
   "time": "O(n · 26)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Dva prolaza",
    "Prvo mesto",
    "Slovo po slovo, sa oba kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 388,
   "title": "Longest Absolute File Path",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-absolute-file-path/",
   "page": "problems/leetcode_0388_longest_absolute_file_path/index.html",
   "date": "2026-12-30",
   "card": "stablo-iz-uvlacenja",
   "summary": "Iz teksta u kom uvlačenje označava dubinu nađi dužinu najdužeg puta do nekog fajla.",
   "topics": [
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Prefix sums",
    "Root-to-leaf path"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "chain",
    "join and concat",
    "match",
    "push and pop",
    "split",
    "trim",
    "truncate"
   ],
   "best": "Niz dužina po dubini",
   "chosen": [
    "Direct addressing",
    "Prefix sums"
   ],
   "time": "O(n)",
   "space": "O(d)",
   "solutions": [
    "Put kao tekst",
    "Stek dužina",
    "Niz dužina po dubini"
   ],
   "lang": "rust"
  },
  {
   "number": 389,
   "title": "Find the Difference",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/find-the-difference/",
   "page": "problems/leetcode_0389_find_the_difference/index.html",
   "date": "2026-12-30",
   "card": "uparivanje-po-kljucu",
   "summary": "Ispremeštanom tekstu je dodato jedno slovo; nađi koje.",
   "topics": [
    "Bit manipulation",
    "Hash table",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Canonical form",
    "Counting",
    "Direct addressing",
    "Sorting",
    "XOR"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "chain",
    "char::from",
    "fold",
    "position",
    "sum and product",
    "zip"
   ],
   "best": "XOR svih slova",
   "chosen": [
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje",
    "Brojači slova",
    "Razlika zbirova",
    "XOR svih slova"
   ],
   "lang": "rust"
  },
  {
   "number": 390,
   "title": "Elimination Game",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/elimination-game/",
   "page": "problems/leetcode_0390_elimination_game/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zagonetka o brisanju naizmenično sa dva kraja, koja se svodi na nekoliko operacija nad bitovima",
   "summary": "Iz spiska od 1 do n briše se svaki drugi broj, naizmenično sleva i zdesna. Koji ostaje?",
   "topics": [
    "Josephus problem",
    "Math",
    "Recursion"
   ],
   "techniques": [
    "Binary representation",
    "Bitmask",
    "Parity",
    "Recursion",
    "Simulation",
    "Symmetry"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "const",
    "leading_zeros and ilog2",
    "step_by",
    "swap and reverse"
   ],
   "best": "Bitovi",
   "chosen": [
    "Binary representation",
    "Bitmask",
    "Parity"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Brisanje iz spiska",
    "Prvi, korak i broj preostalih",
    "Rekurzija sa ogledalom",
    "Bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 391,
   "title": "Perfect Rectangle",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/perfect-rectangle/",
   "page": "problems/leetcode_0391_perfect_rectangle/index.html",
   "date": "2026-12-30",
   "card": "tacno-pokrivanje",
   "summary": "Da li dati pravougaonici zajedno tačno popunjavaju jedan pravougaonik, bez rupe i bez preklapanja.",
   "topics": [
    "Array",
    "Intervals",
    "Math",
    "Sorting"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Parity",
    "Sorting",
    "Sweep line"
   ],
   "structures": [
    "BTreeMap",
    "Vec"
   ],
   "rust": [
    "any and all",
    "chunk_by",
    "extend",
    "i64::from",
    "is_some_and and is_none_or",
    "with_capacity"
   ],
   "best": "Površina i temena",
   "chosen": [
    "Bit packing",
    "Parity",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Svaki par",
    "Pokretna linija",
    "Površina i temena"
   ],
   "lang": "rust"
  },
  {
   "number": 392,
   "title": "Is Subsequence",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/is-subsequence/",
   "page": "problems/leetcode_0392_is_subsequence/index.html",
   "date": "2026-12-30",
   "card": "slican-tekst",
   "summary": "Da li se kraći tekst dobija brisanjem slova iz dužeg, bez menjanja redosleda.",
   "topics": [
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backward DP",
    "Binary search",
    "Direct addressing",
    "Greedy",
    "Inverted index",
    "Two pointers"
   ],
   "structures": [
    "Array",
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "const",
    "enumerate",
    "get",
    "let else",
    "partition_point",
    "position",
    "rev",
    "Slice"
   ],
   "best": "Dva pokazivača",
   "chosen": [
    "Greedy",
    "Two pointers"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Dva pokazivača",
    "Tabela sledećih pojava",
    "Spiskovi mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 393,
   "title": "UTF-8 Validation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/utf-8-validation/",
   "page": "problems/leetcode_0393_utf8_validation/index.html",
   "date": "2026-12-30",
   "card": "citanje-u-delovima",
   "summary": "Da li niz bajtova ima oblik zapisa UTF-8, sa znakovima od jednog do četiri bajta.",
   "topics": [
    "Array",
    "Bit manipulation",
    "UTF-8"
   ],
   "techniques": [
    "Direct addressing",
    "Finite automaton",
    "Length prefix",
    "Simulation",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "chunks",
    "const",
    "copy_within",
    "get",
    "leading_zeros and ilog2",
    "let else",
    "match",
    "Slice",
    "while let"
   ],
   "best": "Tri bajta unazad",
   "chosen": [
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Brojač nastavaka",
    "Cela grupa odjednom",
    "Mašina stanja",
    "Tri bajta unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 394,
   "title": "Decode String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/decode-string/",
   "page": "problems/leetcode_0394_decode_string/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zapis broj[tekst] se u programima ne sreće, a za sažimanje služi gotova biblioteka; provera zagrada je na kartici ugnjezdjenost, a račun iz teksta na kartici izraz-iz-teksta",
   "summary": "Raspakuj zapis oblika k[tekst], u kom se ono u zagradi ponavlja k puta, a zagrade mogu biti jedna u drugoj.",
   "topics": [
    "Recursion",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Doubling",
    "Recursion",
    "Recursive descent parsing",
    "Repeated passes"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "extend",
    "match",
    "mem::replace",
    "mem::take",
    "parse",
    "push and pop",
    "repeat",
    "str::find",
    "take_while",
    "while let"
   ],
   "best": "Jedan izlaz, kraj se umnožava",
   "chosen": [
    "Doubling"
   ],
   "time": "O(n + L)",
   "space": "O(d + L)",
   "solutions": [
    "Zamena najdublje zagrade",
    "Rekurzija sa zajedničkim mestom",
    "Stek posebnih tekstova",
    "Jedan izlaz, kraj se umnožava"
   ],
   "lang": "rust"
  },
  {
   "number": 395,
   "title": "Longest Substring with At Least K Repeating Characters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-substring-with-at-least-k-repeating-characters/",
   "page": "problems/leetcode_0395_longest_substring_at_least_k_repeating/index.html",
   "date": "2026-12-30",
   "card": "najduzi-deo",
   "summary": "Nađi dužinu najduže podniske u kojoj se svako prisutno slovo javlja bar k puta.",
   "topics": [
    "Recursion",
    "Sliding window",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Divide and conquer",
    "Recursion",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "enumerate",
    "Slice",
    "split"
   ],
   "best": "Podeli na retkim slovima",
   "chosen": [
    "Counting",
    "Divide and conquer",
    "Recursion"
   ],
   "time": "O(n · 26)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Prozor po broju vrsta",
    "Podeli na retkim slovima"
   ],
   "lang": "rust"
  },
  {
   "number": 396,
   "title": "Rotate Function",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/rotate-function/",
   "page": "problems/leetcode_0396_rotate_function/index.html",
   "date": "2026-12-30",
   "card": "zbir-dela-niza",
   "summary": "Najveći zbir proizvoda mesta i broja, među svim rotacijama niza.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Sliding window"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "i64::from",
    "rev",
    "Slice"
   ],
   "best": "Razlika susednih rotacija",
   "chosen": [
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gruba sila",
    "Razlika susednih rotacija"
   ],
   "lang": "rust"
  },
  {
   "number": 397,
   "title": "Integer Replacement",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/integer-replacement/",
   "page": "problems/leetcode_0397_integer_replacement/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zagonetka o jednom broju, bez problema koji joj odgovara u običnom programu",
   "summary": "Najmanji broj koraka do 1, kad se paran broj polovi, a neparan menja za ±1.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Dynamic programming",
    "Recursion"
   ],
   "techniques": [
    "Binary representation",
    "Brute force",
    "Greedy",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "HashMap"
   ],
   "rust": [
    "Bit shifts",
    "if let",
    "leading_zeros and ilog2",
    "trailing_zeros and count_ones"
   ],
   "best": "Bez petlje, iz n i 3n",
   "chosen": [
    "Binary representation"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija, oba smera",
    "Rekurzija sa pamćenjem",
    "Pohlepno, po dva bita",
    "Bez petlje, iz n i 3n"
   ],
   "lang": "rust"
  },
  {
   "number": 398,
   "title": "Random Pick Index",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/random-pick-index/",
   "page": "problems/leetcode_0398_random_pick_index/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Slučajno mesto zadatog broja u nizu sa ponavljanjima, svako pojavljivanje sa istom šansom.",
   "topics": [
    "Array",
    "Hash table",
    "Math",
    "Random numbers"
   ],
   "techniques": [
    "Binary search",
    "Counting",
    "Hash table",
    "Inverted index",
    "Reservoir sampling",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "enumerate",
    "impl and methods",
    "or_default",
    "partition_point",
    "sort_unstable_by_key",
    "wrapping_add",
    "wrapping_neg"
   ],
   "best": "Mapa iz broja u mesta",
   "chosen": [
    "Hash table",
    "Inverted index"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Reservoir sampling",
    "Prebroj, pa drugi prolaz",
    "Uređena mesta i binarna pretraga",
    "Mapa iz broja u mesta"
   ],
   "lang": "rust"
  },
  {
   "number": 399,
   "title": "Evaluate Division",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/evaluate-division/",
   "page": "problems/leetcode_0399_evaluate_division/index.html",
   "date": "2026-12-30",
   "card": "preracunavanje-jedinica",
   "summary": "Iz nekoliko poznatih količnika, kao a/b = 2, izračunaj druge, ili vrati −1 kad se ne mogu odrediti.",
   "topics": [
    "Graph",
    "Math"
   ],
   "techniques": [
    "Depth-first search",
    "Dynamic programming",
    "Union-Find",
    "Weighted Union-Find"
   ],
   "structures": [
    "Graph",
    "HashMap",
    "Matrix",
    "Stack",
    "Union-Find",
    "Vec"
   ],
   "rust": [
    "entry",
    "f64",
    "let else",
    "match",
    "match guards",
    "push and pop",
    "while let",
    "zip"
   ],
   "best": "Union-Find sa težinama",
   "chosen": [
    "Union-Find",
    "Weighted Union-Find"
   ],
   "time": "O((n + q) · α(n))",
   "space": "O(n)",
   "solutions": [
    "Obilazak za svako pitanje",
    "Svi parovi unapred",
    "Jedan obilazak, sve u istoj jedinici",
    "Union-Find sa težinama"
   ],
   "lang": "rust"
  },
  {
   "number": 400,
   "title": "Nth Digit",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/nth-digit/",
   "page": "problems/leetcode_0400_nth_digit/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: niz spojenih brojeva se u programima ne sreće; skok na zapis stalne dužine je obično množenje, a pretraga po odgovoru je već na kartici „prva-promena-odgovora“",
   "summary": "Cifra na n-tom mestu u nizu 123456789101112…, gde su svi brojevi napisani spojeno.",
   "topics": [
    "Binary search",
    "Math"
   ],
   "techniques": [
    "Binary search",
    "Binary search on the answer",
    "Brute force",
    "Digit by digit",
    "Simulation"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "i64::from",
    "leading_zeros and ilog2",
    "pow"
   ],
   "best": "Preskakanje grupa",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Pisanje redom",
    "Preskakanje grupa",
    "Binarna pretraga po broju"
   ],
   "lang": "rust"
  },
  {
   "number": 401,
   "title": "Binary Watch",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/binary-watch/",
   "page": "problems/leetcode_0401_binary_watch/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: sat sa lampicama je zagonetka; nabrajanje izbora od po k stavki je na kartici sve-kombinacije, a skup zapisan bitovima na kartici skup-osobina",
   "summary": "Sva vremena koja sat sa deset lampica može da pokaže kad svetli zadat broj njih.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Combinations"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Gosper's hack",
    "Pruning"
   ],
   "structures": [
    "Bitmask",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "enumerate",
    "format!",
    "Slice",
    "trailing_zeros and count_ones"
   ],
   "best": "Tačno toliko jedinica",
   "chosen": [
    "Bitmask",
    "Gosper's hack"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Sva vremena",
    "Biranje lampica",
    "Tačno toliko jedinica"
   ],
   "lang": "rust"
  },
  {
   "number": 402,
   "title": "Remove K Digits",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/remove-k-digits/",
   "page": "problems/leetcode_0402_remove_k_digits/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: brisanje cifara da broj bude najmanji je zagonetka i ne sreće se u programima; stek sa ograničenim brojem skidanja je opisan na stranici pojma Monotonic stack",
   "summary": "Iz broja zapisanog kao tekst obriši k cifara tako da ostane najmanji mogući broj.",
   "topics": [
    "Lexicographic order",
    "Stack",
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Greedy",
    "In-place modification",
    "Monotonic stack",
    "Read and write pointers",
    "Repeated passes"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "char::from",
    "copy_within",
    "position",
    "String::from_utf8",
    "take_while",
    "truncate",
    "Vec::drain",
    "Vec::remove",
    "windows",
    "with_capacity"
   ],
   "best": "Monotoni stek",
   "chosen": [
    "Greedy",
    "Monotonic stack",
    "Read and write pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Cifra po cifra",
    "Najmanja u dozvoljenom delu",
    "Monotoni stek"
   ],
   "lang": "rust"
  },
  {
   "number": 403,
   "title": "Frog Jump",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/frog-jump/",
   "page": "problems/leetcode_0403_frog_jump/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: kretanje po zadatim mestima uz pravilo o dužini poslednjeg skoka se u stvarnim programima ne sreće u ovom obliku; opšta pouka, da u stanje ulazi i poslednji korak, važi za svaku pretragu stanja",
   "summary": "Žaba skače s kamena na kamen, a svaki skok sme da se razlikuje od prethodnog najviše za jedan. Može li do poslednjeg kamena?",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Bitmask",
    "Brute force",
    "Depth-first search",
    "Dynamic programming",
    "Memoization",
    "Recursion"
   ],
   "structures": [
    "HashMap",
    "HashSet",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "is_some_and and is_none_or",
    "rev",
    "Slice"
   ],
   "best": "Unapred, u bitovima",
   "chosen": [
    "Bitmask",
    "Dynamic programming"
   ],
   "time": "O(n²)",
   "space": "O(n²)",
   "solutions": [
    "Rekurzija",
    "Pamćenje parova",
    "Tabela kamen × skok",
    "Unapred, u bitovima"
   ],
   "lang": "rust"
  },
  {
   "number": 404,
   "title": "Sum of Left Leaves",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/sum-of-left-leaves/",
   "page": "problems/leetcode_0404_sum_of_left_leaves/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: podatak koji se uz čvor nosi naniže je na kartici stablo već pokriven zadatkom 98, a zbir samo levih listova se u programima ne sreće, jer u hijerarhijama deca nemaju levu i desnu stranu",
   "summary": "Zbir vrednosti svih listova koji su levo dete svog roditelja.",
   "topics": [
    "Binary tree",
    "Recursion"
   ],
   "techniques": [
    "Depth-first search",
    "Morris traversal",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "if let",
    "let else",
    "match guards",
    "push and pop",
    "Rc and RefCell",
    "while let"
   ],
   "best": "Rekurzija sa oznakom",
   "chosen": [
    "Depth-first search",
    "Recursion"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Rekurzija sa oznakom",
    "Stek sa oznakom",
    "Morisov obilazak"
   ],
   "lang": "rust"
  },
  {
   "number": 405,
   "title": "Convert a Number to Hexadecimal",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/convert-a-number-to-hexadecimal/",
   "page": "problems/leetcode_0405_convert_a_number_to_hexadecimal/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: heksadecimalni ispis je gotov u format!, sa {:x} za broj i {:02x} za svaki bajt",
   "summary": "Heksadecimalni zapis 32-bitnog broja, negativni u komplementu dvojke, bez gotove funkcije.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Math",
    "Strings"
   ],
   "techniques": [
    "Digit by digit",
    "Direct addressing"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "char::from",
    "chunks_exact",
    "const",
    "copy_from_slice",
    "from_be_bytes and to_be_bytes",
    "leading_zeros and ilog2",
    "rev",
    "String::from_utf8",
    "swap and reverse",
    "with_capacity",
    "zip"
   ],
   "best": "Po četiri bita od vrha",
   "chosen": [
    "Digit by digit"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Deljenje sa 16",
    "Po četiri bita od vrha",
    "Tabela po bajtovima"
   ],
   "lang": "rust"
  },
  {
   "number": 406,
   "title": "Queue Reconstruction by Height",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/queue-reconstruction-by-height/",
   "page": "problems/leetcode_0406_queue_reconstruction_by_height/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: red se u stvarnim programima čuva neposredno ili se uređuje po ključu; ne obnavlja se iz broja viših ispred",
   "summary": "Sastavi red ljudi ako svako zna svoju visinu i koliko je bar toliko visokih stajalo ispred.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Fenwick tree",
    "Greedy",
    "Insertion sort",
    "Sorting"
   ],
   "structures": [
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "mem::take",
    "Reverse",
    "sort_unstable_by_key",
    "Vec::insert",
    "with_capacity"
   ],
   "best": "Fenwick tree",
   "chosen": [
    "Fenwick tree",
    "Greedy",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Prazna mesta redom",
    "Umetanje od najvišeg",
    "Fenwick tree"
   ],
   "lang": "rust"
  },
  {
   "number": 407,
   "title": "Trapping Rain Water II",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/trapping-rain-water-ii/",
   "page": "problems/leetcode_0407_trapping_rain_water_2/index.html",
   "date": "2026-12-30",
   "card": "najjeftiniji-put",
   "summary": "Koliko vode ostane na terenu zadatom tabelom visina, kad višak oteče preko ivice.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Dijkstra's algorithm",
    "Direct addressing",
    "Flood fill",
    "Forward and backward passes",
    "Minimax",
    "Repeated passes"
   ],
   "structures": [
    "BinaryHeap",
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "Bit shifts",
    "fill",
    "i32::MIN and i32::MAX",
    "impl and methods",
    "Reverse",
    "trailing_zeros and count_ones",
    "while let",
    "wrapping_add"
   ],
   "best": "Kante po visini",
   "chosen": [
    "Dijkstra's algorithm",
    "Direct addressing"
   ],
   "time": "O(m · n + H)",
   "space": "O(m · n + H)",
   "solutions": [
    "Ponavljanje prolaza",
    "Gomila od ivice",
    "Gomila i stek",
    "Kante po visini"
   ],
   "lang": "rust"
  },
  {
   "number": 408,
   "title": "Valid Word Abbreviation",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-word-abbreviation/",
   "page": "problems/leetcode_0408_valid_word_abbreviation/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: skraćenice sa brojem preskočenih slova (i18n, k8s) se u programima prepoznaju iz spiska, a ne proveravaju; za pravila sa džokerima postoji kartica sablon-sa-zvezdicom",
   "summary": "Da li skraćenica, u kojoj brojevi stoje umesto preskočenih slova, odgovara reči.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Two pointers",
    "Wildcard matching"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "get",
    "peekable",
    "resize",
    "saturating_mul",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Dva pokazivača",
   "chosen": [
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Razvijanje",
    "Dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 409,
   "title": "Longest Palindrome",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/longest-palindrome/",
   "page": "problems/leetcode_0409_longest_palindrome/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: slaganje palindroma je zagonetka, a brojanje po ključu je već na kartici grupisanje",
   "summary": "Dužina najdužeg palindroma koji može da se složi od slova teksta, uz razliku malih i velikih.",
   "topics": [
    "Bit manipulation",
    "Greedy",
    "Palindrome",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Counting",
    "Direct addressing",
    "Hash table",
    "Parity",
    "XOR"
   ],
   "structures": [
    "Array",
    "HashSet",
    "String"
   ],
   "rust": [
    "Bit shifts",
    "sum and product",
    "trailing_zeros and count_ones"
   ],
   "best": "Maska parnosti",
   "chosen": [
    "Bitmask",
    "Parity",
    "XOR"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skup bez para",
    "Brojači slova",
    "Maska parnosti"
   ],
   "lang": "rust"
  },
  {
   "number": 410,
   "title": "Split Array Largest Sum",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/split-array-largest-sum/",
   "page": "problems/leetcode_0410_split_array_largest_sum/index.html",
   "date": "2026-12-30",
   "card": "prva-promena-odgovora",
   "summary": "Iseci niz na k uzastopnih delova tako da najveći zbir dela bude što manji.",
   "topics": [
    "Array",
    "Binary search",
    "Dynamic programming"
   ],
   "techniques": [
    "Binary search on the answer",
    "DP over prefixes",
    "Greedy",
    "Prefix sums",
    "Rolling array",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "i32::MIN and i32::MAX",
    "match",
    "mem::swap",
    "rev",
    "sum and product"
   ],
   "best": "Pretraga po odgovoru",
   "chosen": [
    "Binary search on the answer",
    "Greedy"
   ],
   "time": "O(n log W)",
   "space": "O(1)",
   "solutions": [
    "Tabela po broju delova",
    "Tabela sa klizećim rezom",
    "Pretraga po odgovoru"
   ],
   "lang": "rust"
  },
  {
   "number": 411,
   "title": "Minimum Unique Word Abbreviation",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/minimum-unique-word-abbreviation/",
   "page": "problems/leetcode_0411_minimum_unique_word_abbreviation/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: brojevi umesto slova se u programima ne sreću, a za kratku jedinstvenu oznaku (skraćeni heš, id) dovoljan je najkraći početak koji se razlikuje od suseda u uređenom spisku; skupovi kao maske su već na kartici skup-osobina",
   "summary": "Nađi najkraću skraćenicu reči koja ne odgovara nijednoj reči iz rečnika.",
   "topics": [
    "Bit manipulation",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Pruning",
    "Sorting"
   ],
   "structures": [
    "Bitmask",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "fold",
    "get",
    "let else",
    "trailing_zeros and count_ones",
    "wrapping_neg",
    "zip"
   ],
   "best": "Pretraga sa odsecanjem",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Pruning"
   ],
   "time": "O(m · 2ⁿ)",
   "space": "O(m + n)",
   "solutions": [
    "Od najkraće",
    "Maske razlika",
    "Pretraga sa odsecanjem"
   ],
   "lang": "rust"
  },
  {
   "number": 412,
   "title": "Fizz Buzz",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/fizz-buzz/",
   "page": "problems/leetcode_0412_fizz_buzz/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: igra sa brojanjem; korisna misao, pravila kao tabela umesto grana, je opisana na stranici, a za karticu je premala",
   "summary": "Za brojeve od 1 do n: „Fizz“ za deljive sa 3, „Buzz“ za deljive sa 5, oba za deljive sa 15, inače broj.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Direct addressing",
    "Simulation"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "const",
    "cycle",
    "match",
    "with_capacity",
    "zip"
   ],
   "best": "Grananje sa ostacima",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Grananje sa ostacima",
    "Tekst iz delova",
    "Brojači bez deljenja",
    "Obrazac od 15"
   ],
   "lang": "rust"
  },
  {
   "number": 413,
   "title": "Arithmetic Slices",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/arithmetic-slices/",
   "page": "problems/leetcode_0413_arithmetic_slices/index.html",
   "date": "2026-12-30",
   "card": "najduzi-deo",
   "summary": "Broj neprekidnih delova od bar tri broja u kojima je razlika susednih svuda ista.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Arithmetic series",
    "Brute force",
    "Dynamic programming",
    "Grouping consecutive runs"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "i64::from",
    "windows"
   ],
   "best": "Koliko se završava ovde",
   "chosen": [
    "Dynamic programming"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Provera svakog dela",
    "Formula po deonici",
    "Koliko se završava ovde"
   ],
   "lang": "rust"
  },
  {
   "number": 414,
   "title": "Third Maximum Number",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/third-maximum-number/",
   "page": "problems/leetcode_0414_third_maximum_number/index.html",
   "date": "2026-12-30",
   "card": "najveci-k",
   "summary": "Treći po veličini različit broj u nizu; ako različitih nema tri, najveći.",
   "topics": [
    "Array",
    "Sorting"
   ],
   "techniques": [
    "Simulation",
    "Sorting"
   ],
   "structures": [
    "BTreeSet",
    "Vec"
   ],
   "rust": [
    "const",
    "dedup",
    "get",
    "i32::MIN and i32::MAX",
    "i64::from",
    "sort_by"
   ],
   "best": "Tri promenljive",
   "chosen": [
    "Simulation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uređivanje",
    "Uređen skup od tri člana",
    "Tri promenljive"
   ],
   "lang": "rust"
  },
  {
   "number": 415,
   "title": "Add Strings",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/add-strings/",
   "page": "problems/leetcode_0415_add_strings/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: velike brojeve sabira gotova biblioteka",
   "summary": "Saberi dva velika cela broja zadata kao tekst, bez pretvaranja celog teksta u broj.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Block-wise addition",
    "Carry propagation",
    "Digit by digit",
    "In-place modification"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "Bit shifts",
    "chunks",
    "const",
    "from_be_bytes and to_be_bytes",
    "match guards",
    "overflowing_add",
    "rev",
    "String::from_utf8",
    "swap and reverse",
    "Vec::insert",
    "with_capacity"
   ],
   "best": "Osam cifara odjednom",
   "chosen": [
    "Block-wise addition",
    "Carry propagation",
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Cifra po cifra",
    "Izmena u mestu",
    "Osam cifara odjednom"
   ],
   "lang": "rust"
  },
  {
   "number": 416,
   "title": "Partition Equal Subset Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/partition-equal-subset-sum/",
   "page": "problems/leetcode_0416_partition_equal_subset_sum/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Da li brojevi mogu da se podele na dve grupe sa jednakim zbirom.",
   "topics": [
    "Array",
    "Dynamic programming"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Dynamic programming",
    "Knapsack",
    "Memoization",
    "Pruning",
    "Rolling array"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "let else",
    "rev",
    "split_first and split_last",
    "zip"
   ],
   "best": "Zbirovi kao bitovi",
   "chosen": [
    "Bitmask",
    "Dynamic programming",
    "Knapsack"
   ],
   "time": "O(n · K / 64)",
   "space": "O(K)",
   "solutions": [
    "Uzmi ili preskoči",
    "Rekurzija sa pamćenjem",
    "Jedan red, unazad",
    "Zbirovi kao bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 417,
   "title": "Pacific Atlantic Water Flow",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/pacific-atlantic-water-flow/",
   "page": "problems/leetcode_0417_pacific_atlantic_water_flow/index.html",
   "date": "2026-12-30",
   "card": "povezane-oblasti",
   "summary": "Polja ostrva sa kojih voda, idući na susede koji nisu viši, stiže i u Pacifik i u Atlantik.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Bitmask",
    "Bit packing",
    "Brute force",
    "Depth-first search",
    "Flood fill",
    "Forward and backward passes",
    "Repeated passes",
    "Sorting"
   ],
   "structures": [
    "Bitmask",
    "Graph",
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "chain",
    "const",
    "copy_from_slice",
    "fill",
    "push and pop",
    "while let",
    "with_capacity",
    "wrapping_add"
   ],
   "best": "Od obala uzbrdo",
   "chosen": [
    "Bitmask",
    "Depth-first search",
    "Flood fill"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Pretraga sa svakog polja",
    "Ponavljanje prolaza",
    "Redom po visini",
    "Od obala uzbrdo"
   ],
   "lang": "rust"
  },
  {
   "number": 418,
   "title": "Sentence Screen Fitting",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sentence-screen-fitting/",
   "page": "problems/leetcode_0418_sentence_screen_fitting/index.html",
   "date": "2026-12-30",
   "card": "krug-u-lancu",
   "summary": "Koliko puta cela rečenica stane na ekran zadate širine i visine, bez deljenja reči.",
   "topics": [
    "Strings",
    "Text wrapping"
   ],
   "techniques": [
    "Cycle and stride",
    "Memoization",
    "Pigeonhole principle",
    "Simulation"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "if let",
    "join and concat"
   ],
   "best": "Skok i nazad, uz ponavljanje",
   "chosen": [
    "Cycle and stride",
    "Simulation"
   ],
   "time": "O(n · w)",
   "space": "O(n · w)",
   "solutions": [
    "Reč po reč",
    "Tabela po početnoj reči",
    "Spojen tekst, skok i nazad",
    "Skok i nazad, uz ponavljanje"
   ],
   "lang": "rust"
  },
  {
   "number": 419,
   "title": "Battleships in a Board",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/battleships-in-a-board/",
   "page": "problems/leetcode_0419_battleships_in_a_board/index.html",
   "date": "2026-12-30",
   "card": "povezane-oblasti",
   "summary": "Broj pravih brodova na tabli; dva broda se ne dodiruju. Po mogućstvu u jednom prolazu i bez dodatne memorije.",
   "topics": [
    "Array",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Counting",
    "Depth-first search",
    "Flood fill",
    "In-place modification"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "impl Iterator",
    "Slice",
    "take_while",
    "while let",
    "windows",
    "wrapping_add",
    "zip"
   ],
   "best": "Brojanje početaka",
   "chosen": [
    "Counting"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Obilazak sa pamćenjem",
    "Potapanje u samoj tabli",
    "Polja manje dodiri",
    "Brojanje početaka"
   ],
   "lang": "rust"
  },
  {
   "number": 420,
   "title": "Strong Password Checker",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/strong-password-checker/",
   "page": "problems/leetcode_0420_strong_password_checker/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: program lozinku samo proverava i ispisuje koje pravilo nije ispunjeno, a najmanji broj poteza do ispravne nikome ne treba; razlika između dva teksta je na kartici slican-tekst",
   "summary": "Najmanji broj ubacivanja, brisanja i zamena do lozinke koja ispunjava sva pravila.",
   "topics": [
    "Greedy",
    "Modular arithmetic",
    "Strings"
   ],
   "techniques": [
    "Breadth-first search",
    "Canonical form",
    "Counting",
    "Greedy",
    "Grouping consecutive runs"
   ],
   "structures": [
    "BinaryHeap",
    "HashSet",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "BinaryHeap",
    "chunk_by",
    "is_ascii_alphanumeric",
    "let else",
    "retain",
    "Reverse"
   ],
   "best": "Brojanje ostataka",
   "chosen": [
    "Counting",
    "Greedy",
    "Grouping consecutive runs"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Pretraga stanja",
    "Red iz gomile",
    "Brojanje ostataka"
   ],
   "lang": "rust"
  },
  {
   "number": 421,
   "title": "Maximum XOR of Two Numbers in an Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/",
   "page": "problems/leetcode_0421_maximum_xor_of_two_numbers/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: par brojeva sa najvećim XOR-om se u stvarnim programima ne traži; uređen niz umesto stabla za pitanja o početku je već na kartici pretraga-po-prefiksu",
   "summary": "Najveći XOR koji daju neka dva broja iz niza, brže od provere svih parova.",
   "topics": [
    "Array",
    "Binary representation",
    "Bit manipulation",
    "Trie"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Complement lookup",
    "Greedy",
    "Hash table",
    "Sorting",
    "Trie"
   ],
   "structures": [
    "HashSet",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "fold",
    "leading_zeros and ilog2",
    "mem::swap",
    "partition_point",
    "Slice",
    "split_at"
   ],
   "best": "Uređen niz",
   "chosen": [
    "Binary search",
    "Greedy",
    "Sorting"
   ],
   "time": "O(n log n + n · w)",
   "space": "O(n)",
   "solutions": [
    "Svi parovi",
    "Stablo bitova",
    "Skup početaka",
    "Uređen niz"
   ],
   "lang": "rust"
  },
  {
   "number": 422,
   "title": "Valid Word Square",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/valid-word-square/",
   "page": "problems/leetcode_0422_valid_word_square/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: provera da je tabela jednaka sebi presavijenoj po dijagonali je kratka petlja, a tabela sa redovima različite dužine se u tom obliku retko sreće",
   "summary": "Da li se svaki red čita isto kao kolona sa istim brojem, kad reči nisu iste dužine.",
   "topics": [
    "Array",
    "Strings"
   ],
   "techniques": [
    "Counting",
    "Matrix transpose",
    "Symmetry"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "enumerate",
    "get",
    "push and pop",
    "zip"
   ],
   "best": "Svaki par jednom",
   "chosen": [
    "Counting",
    "Symmetry"
   ],
   "time": "O(N)",
   "space": "O(1)",
   "solutions": [
    "Napravi kolone",
    "Svako slovo",
    "Svaki par jednom"
   ],
   "lang": "rust"
  },
  {
   "number": 423,
   "title": "Reconstruct Original Digits from English",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/reconstruct-original-digits-from-english/",
   "page": "problems/leetcode_0423_reconstruct_original_digits/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zagonetka o slovima engleskih naziva cifara; formule važe samo za tih deset reči",
   "summary": "Od izmešanih slova engleskih naziva cifara vrati te cifre, uređene rastuće.",
   "topics": [
    "Math",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Counting",
    "Direct addressing"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "const",
    "resize",
    "String::from_utf8",
    "zip"
   ],
   "best": "Rešen sistem jednačina",
   "chosen": [
    "Counting",
    "Direct addressing"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Vraćanje unazad",
    "Skidanje po jedinstvenom slovu",
    "Rešen sistem jednačina"
   ],
   "lang": "rust"
  },
  {
   "number": 424,
   "title": "Longest Repeating Character Replacement",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/longest-repeating-character-replacement/",
   "page": "problems/leetcode_0424_longest_repeating_character_replacement/index.html",
   "date": "2026-12-30",
   "card": "najduzi-deo",
   "summary": "Dužina najdužeg dela teksta koji sa najviše k izmena može da bude od jednog slova.",
   "topics": [
    "Sliding window",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "zip"
   ],
   "best": "Prozor koji se ne skuplja",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svi delovi",
    "Prozor za svako slovo",
    "Prozor koji se ne skuplja"
   ],
   "lang": "rust"
  },
  {
   "number": 425,
   "title": "Word Squares",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/word-squares/",
   "page": "problems/leetcode_0425_word_squares/index.html",
   "date": "2026-12-30",
   "card": "sve-kombinacije",
   "summary": "Svi kvadrati od datih reči u kojima je svaki red isti kao kolona sa istim brojem.",
   "topics": [
    "Array",
    "Recursion",
    "Strings",
    "Trie"
   ],
   "techniques": [
    "Backtracking",
    "Binary search",
    "Bitmask",
    "Constraint propagation",
    "Hash table",
    "Set intersection",
    "Sorting",
    "Symmetry",
    "Trie"
   ],
   "structures": [
    "HashMap",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "Bit shifts",
    "Default",
    "entry",
    "let else",
    "Lifetimes",
    "or_default",
    "Ordering",
    "partition_point",
    "push and pop",
    "trailing_zeros and count_ones",
    "zip"
   ],
   "best": "Polje po polje",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Constraint propagation",
    "Set intersection",
    "Trie"
   ],
   "time": "O(n · L + P · L)",
   "space": "O(n · L)",
   "solutions": [
    "Proveri sve reči",
    "Tabela početaka",
    "Uređen spisak",
    "Polje po polje"
   ],
   "lang": "rust"
  },
  {
   "number": 426,
   "title": "Convert Binary Search Tree to Sorted Doubly Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/convert-binary-search-tree-to-sorted-doubly-linked-list/",
   "page": "problems/leetcode_0426_convert_binary_search_tree_to_sorted_doubly_linked_list/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: u programu se uređen redosled čita iz BTreeMap ili obilaskom (kartica stablo), a stablo se zbog toga ne razgrađuje; krug od Rc veza se uz to ne oslobađa sam",
   "summary": "Preveži stablo pretrage na mestu u kružnu dvostruko povezanu listu, uređenu od najmanjeg ka najvećem.",
   "topics": [
    "Binary search tree",
    "Binary tree",
    "Linked list"
   ],
   "techniques": [
    "Appending to a list tail",
    "Divide and conquer",
    "In-place modification",
    "Recursion",
    "Tree rotation",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Doubly linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "if let",
    "let else",
    "? operator",
    "Option::replace",
    "Rc and RefCell",
    "take",
    "while let"
   ],
   "best": "Rotacije",
   "chosen": [
    "In-place modification",
    "Tree rotation"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Spisak čvorova",
    "Obilazak sa stekom",
    "Spajanje krugova",
    "Rotacije"
   ],
   "lang": "rust"
  },
  {
   "number": 427,
   "title": "Construct Quad Tree",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/construct-quad-tree/",
   "page": "problems/leetcode_0427_construct_quad_tree/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Od kvadratne tabele nula i jedinica napravi stablo u kom je svaki jednobojan kvadrat jedan list, a ostali imaju četvoro dece.",
   "topics": [
    "Array",
    "Matrix",
    "Recursion"
   ],
   "techniques": [
    "2D prefix sums",
    "Bit packing",
    "Bottom-up tree recursion",
    "Brute force",
    "Divide and conquer"
   ],
   "structures": [
    "Matrix",
    "Quadtree",
    "Vec"
   ],
   "rust": [
    "any and all",
    "Bit shifts",
    "fold",
    "impl and methods",
    "Option<Box<T>>",
    "split_at"
   ],
   "best": "Redovi kao bitovi",
   "chosen": [
    "Bit packing"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Pregled celog kvadrata",
    "Spajanje četiri lista",
    "Prefiksni zbirovi",
    "Redovi kao bitovi"
   ],
   "lang": "rust"
  },
  {
   "number": 428,
   "title": "Serialize and Deserialize N-ary Tree",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/serialize-and-deserialize-n-ary-tree/",
   "page": "problems/leetcode_0428_serialize_deserialize_nary_tree/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Stablo sa proizvoljnim brojem dece pretvori u tekst, i iz tog teksta vrati isto stablo.",
   "topics": [
    "N-ary tree",
    "Recursion",
    "Strings"
   ],
   "techniques": [
    "Bit packing",
    "Bottom-up tree recursion",
    "Length prefix",
    "Level-order traversal",
    "Recursion",
    "Serialization",
    "Tree traversal"
   ],
   "structures": [
    "N-ary tree",
    "Stack",
    "String",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "char::from",
    "clone",
    "extend",
    "format!",
    "impl and methods",
    "let else",
    "match",
    "? operator",
    "parse",
    "push and pop",
    "Rc and RefCell",
    "rev",
    "split",
    "Vec::drain",
    "while let"
   ],
   "best": "Dete i brat, dva bita",
   "chosen": [
    "Bit packing",
    "Serialization"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Oznaka kraja",
    "Nivo po nivo",
    "Broj dece uz čvor",
    "Dete i brat, dva bita"
   ],
   "lang": "rust"
  },
  {
   "number": 429,
   "title": "N-ary Tree Level Order Traversal",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/n-ary-tree-level-order-traversal/",
   "page": "problems/leetcode_0429_nary_level_order/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Vrati vrednosti stabla sa proizvoljnim brojem dece po nivoima, svaki nivo kao poseban spisak.",
   "topics": [
    "N-ary tree"
   ],
   "techniques": [
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "N-ary tree",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "if let",
    "let else",
    "mem::swap",
    "Rc and RefCell",
    "Slice",
    "Vec::drain",
    "with_capacity"
   ],
   "best": "Tekući i sledeći nivo",
   "chosen": [
    "Level-order traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Red sa brojanjem",
    "Rekurzija sa dubinom",
    "Tekući i sledeći nivo"
   ],
   "lang": "rust"
  },
  {
   "number": 430,
   "title": "Flatten a Multilevel Doubly Linked List",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/",
   "page": "problems/leetcode_0430_flatten_a_multilevel_doubly_linked_list/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ugnježdeni podaci se u programu čitaju redom po dubini obilaskom (kartica stablo), a ne prevezivanjem čvorova liste",
   "summary": "Dvostruko povezana lista čiji čvorovi imaju podliste postaje jedna ravna lista; podlista dolazi odmah iza svog čvora.",
   "topics": [
    "Depth-first search",
    "Linked list"
   ],
   "techniques": [
    "Appending to a list tail",
    "Depth-first search",
    "In-place modification",
    "Recursion"
   ],
   "structures": [
    "Doubly linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "if let",
    "let else",
    "Option::replace",
    "Rc and RefCell",
    "take",
    "Weak",
    "while let"
   ],
   "best": "Umetanje na mesto",
   "chosen": [
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Stek ostataka",
    "Rekurzija koja vraća kraj",
    "Umetanje na mesto"
   ],
   "lang": "rust"
  },
  {
   "number": 431,
   "title": "Encode N-ary Tree to Binary Tree",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/encode-n-ary-tree-to-binary-tree/",
   "page": "problems/leetcode_0431_encode_nary_tree_to_binary_tree/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Stablo sa proizvoljnim brojem dece pretvori u binarno, i iz binarnog vrati isto stablo.",
   "topics": [
    "Binary tree",
    "N-ary tree",
    "Recursion"
   ],
   "techniques": [
    "Bottom-up tree recursion",
    "Divide and conquer",
    "Level-order traversal",
    "Recursion",
    "Tree traversal"
   ],
   "structures": [
    "Binary tree",
    "N-ary tree",
    "Stack",
    "VecDeque"
   ],
   "rust": [
    "borrow and borrow_mut",
    "clone",
    "extend",
    "impl and methods",
    "last_mut",
    "match guards",
    "mem::take",
    "? operator",
    "push and pop",
    "Rc and RefCell",
    "rev",
    "Slice patterns",
    "split_at",
    "swap and reverse",
    "while let",
    "with_capacity"
   ],
   "best": "Popis, pa od kraja",
   "chosen": [
    "Bottom-up tree recursion",
    "Tree traversal"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija po deci",
    "Nivo po nivo, sa redom",
    "Popis, pa od kraja",
    "Uravnotežena deca"
   ],
   "lang": "rust"
  },
  {
   "number": 432,
   "title": "All O`one Data Structure",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/all-oone-data-structure/",
   "page": "problems/leetcode_0432_all_oone_data_structure/index.html",
   "date": "2026-12-30",
   "card": "najcesci-uz-promene",
   "summary": "Brojač tekstova koji u svakom trenutku zna ključ sa najvećim i sa najmanjim brojem, sa svim pozivima u O(1).",
   "topics": [
    "Hash table",
    "Linked list"
   ],
   "techniques": [
    "Counting",
    "Dummy head node",
    "Swapping to the block edge"
   ],
   "structures": [
    "Balanced tree",
    "BTreeSet",
    "Doubly linked list",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "impl and methods",
    "let else",
    "max_by_key",
    "Rc and RefCell",
    "swap_remove"
   ],
   "best": "Uređen niz sa blokovima",
   "chosen": [
    "Swapping to the block edge"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Samo mapa brojača",
    "Mapa i uređen skup",
    "Dvostruko povezana lista grupa",
    "Uređen niz sa blokovima"
   ],
   "lang": "rust"
  },
  {
   "number": 433,
   "title": "Minimum Genetic Mutation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-genetic-mutation/",
   "page": "problems/leetcode_0433_minimum_genetic_mutation/index.html",
   "date": "2026-12-30",
   "card": "najmanje-koraka",
   "summary": "Najmanji broj promena jednog slova od početnog do ciljnog gena, kad svaki usputni gen mora da bude na spisku.",
   "topics": [
    "Bit manipulation",
    "Graph",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Bidirectional BFS",
    "Bit packing",
    "Breadth-first search",
    "Hash table",
    "XOR"
   ],
   "structures": [
    "Graph",
    "HashSet",
    "Vec",
    "VecDeque"
   ],
   "rust": [
    "as_bytes",
    "Bit shifts",
    "fold",
    "let else",
    "mem::swap",
    "position",
    "swap_remove",
    "trailing_zeros and count_ones",
    "while let",
    "zip"
   ],
   "best": "Gen kao broj, razlika jednim XOR-om",
   "chosen": [
    "Bit packing",
    "Breadth-first search",
    "XOR"
   ],
   "time": "O(m · n + n²)",
   "space": "O(n)",
   "solutions": [
    "Pretraga u širinu, poređenje sa celim spiskom",
    "Pretraga u širinu, sve jednoslovne izmene",
    "Dvosmerna pretraga u širinu",
    "Gen kao broj, razlika jednim XOR-om"
   ],
   "lang": "rust"
  },
  {
   "number": 434,
   "title": "Number of Segments in a String",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/number-of-segments-in-a-string/",
   "page": "problems/leetcode_0434_number_of_segments_in_a_string/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: jedan poziv iz biblioteke, split_whitespace().count()",
   "summary": "Koliko reči ima tekst, kad razmaka može da bude više zaredom i na krajevima?",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Finite automaton",
    "Grouping consecutive runs"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "as_bytes",
    "enum",
    "let else",
    "match",
    "split",
    "split_first and split_last",
    "split_whitespace",
    "zip"
   ],
   "best": "Počeci reči",
   "chosen": [
    "Grouping consecutive runs"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Gotova podela",
    "Automat sa dva stanja",
    "Počeci reči"
   ],
   "lang": "rust"
  },
  {
   "number": 435,
   "title": "Non-overlapping Intervals",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/non-overlapping-intervals/",
   "page": "problems/leetcode_0435_non_overlapping_intervals/index.html",
   "date": "2026-12-30",
   "card": "najvece-istovremeno",
   "summary": "Najmanji broj intervala koje treba izbaciti da se preostali ne preklapaju.",
   "topics": [
    "Array",
    "Greedy",
    "Intervals"
   ],
   "techniques": [
    "Binary search",
    "Direct addressing",
    "Dynamic programming",
    "Greedy",
    "Interval scheduling",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "i32::MIN and i32::MAX",
    "let else",
    "partition_point",
    "sort_unstable_by_key",
    "zip"
   ],
   "best": "Uvek najraniji kraj",
   "chosen": [
    "Greedy",
    "Interval scheduling",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Najbolji izbor do svakog, preko svih prethodnika",
    "Najbolji izbor do svakog, prethodnik binarnom pretragom",
    "Redom po početku, u sudaru ostaje manji kraj",
    "Uvek najraniji kraj",
    "Tabela krajeva"
   ],
   "lang": "rust"
  },
  {
   "number": 436,
   "title": "Find Right Interval",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-right-interval/",
   "page": "problems/leetcode_0436_find_right_interval/index.html",
   "date": "2026-12-30",
   "card": "opseg-u-uredjenom",
   "summary": "Za svaki interval mesto onog koji prvi počinje na njegovom kraju ili posle njega.",
   "topics": [
    "Array",
    "Binary search",
    "Intervals",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Direct addressing",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "get",
    "is_some_and and is_none_or",
    "let else",
    "partition_point",
    "rev",
    "sort_unstable_by_key",
    "zip"
   ],
   "best": "Uređeni počeci i binarna pretraga",
   "chosen": [
    "Binary search",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Prolaz kroz sve početke",
    "Uređeni počeci i binarna pretraga",
    "Uređeni počeci i krajevi, dva pokazivača",
    "Tabela po vrednosti početka"
   ],
   "lang": "rust"
  },
  {
   "number": 437,
   "title": "Path Sum III",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/path-sum-iii/",
   "page": "problems/leetcode_0437_path_sum_3/index.html",
   "date": "2026-12-30",
   "card": "zbir-dela-niza",
   "summary": "Prebroj puteve naniže, od bilo kog do bilo kog čvora, čiji je zbir tačno traženi broj.",
   "topics": [
    "Binary tree",
    "Depth-first search",
    "Hash table"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Complement lookup",
    "Depth-first search",
    "Hash table",
    "Prefix sums",
    "Recursion"
   ],
   "structures": [
    "Binary tree",
    "HashMap",
    "Vec"
   ],
   "rust": [
    "borrow and borrow_mut",
    "entry",
    "Hasher and BuildHasherDefault",
    "i64::from",
    "impl and methods",
    "push and pop",
    "Rc and RefCell",
    "sum and product",
    "with_capacity"
   ],
   "best": "Heš tabela zbirova",
   "chosen": [
    "Backtracking",
    "Hash table",
    "Prefix sums"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Pretraga iz svakog čvora",
    "Niz zbirova na putu",
    "Heš tabela zbirova"
   ],
   "lang": "rust"
  },
  {
   "number": 438,
   "title": "Find All Anagrams in a String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-all-anagrams-in-a-string/",
   "page": "problems/leetcode_0438_find_all_anagrams_in_a_string/index.html",
   "date": "2026-12-30",
   "card": "tekst-u-tekstu",
   "summary": "Sva mesta u tekstu na kojima počinje neki anagram obrasca; delovi smeju da se preklapaju.",
   "topics": [
    "Hash table",
    "Sliding window",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "enumerate",
    "windows",
    "zip"
   ],
   "best": "Prozor stalne širine",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Sliding window"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Svaki deo iznova",
    "Prozor stalne širine",
    "Prozor bez viška"
   ],
   "lang": "rust"
  },
  {
   "number": 439,
   "title": "Ternary Expression Parser",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/ternary-expression-parser/",
   "page": "problems/leetcode_0439_ternary_expression_parser/index.html",
   "date": "2026-12-30",
   "card": "izraz-iz-teksta",
   "summary": "Vrednost ugnježdenih uslova oblika T?a:b, zapisanih bez zagrada.",
   "topics": [
    "Recursion",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Recursion",
    "Recursive descent parsing"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "as_bytes",
    "char::from",
    "get",
    "match",
    "push and pop",
    "rev",
    "while let"
   ],
   "best": "Preskakanje nepotrebne grane",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Rekurzija po gramatici",
    "Zdesna nalevo, sa stekom",
    "Preskakanje nepotrebne grane"
   ],
   "lang": "rust"
  },
  {
   "number": 440,
   "title": "K-th Smallest in Lexicographical Order",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/k-th-smallest-in-lexicographical-order/",
   "page": "problems/leetcode_0440_kth_smallest_in_lexicographical_order/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: mesto u spisku svih brojeva od 1 do n poređanih kao tekst se u programima ne traži; stvarni spiskovi imaju rupe, a k-ti po početku reči daje uređen niz ili stablo sa brojačima",
   "summary": "Koji je broj na k-tom mestu kad se brojevi od 1 do n poređaju kao reči u rečniku, za n do milijardu.",
   "topics": [
    "Lexicographic order",
    "Math",
    "Trie"
   ],
   "techniques": [
    "Counting",
    "Digit by digit",
    "Lexicographic order",
    "Simulation",
    "Tree traversal"
   ],
   "structures": [
    "Trie"
   ],
   "rust": [
    "i64::from",
    "leading_zeros and ilog2",
    "pow"
   ],
   "best": "Cifra po cifra",
   "chosen": [
    "Digit by digit",
    "Lexicographic order"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Redom do k-tog",
    "Preskakanje celih grana",
    "Cifra po cifra"
   ],
   "lang": "rust"
  },
  {
   "number": 441,
   "title": "Arranging Coins",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/arranging-coins/",
   "page": "problems/leetcode_0441_arranging_coins/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: stepenice od novčića su zagonetka; zamka sa zaokruživanjem korena je na stranici pojma f64, a pretraga po odgovoru već ima karticu prva-promena-odgovora",
   "summary": "Koliko punih redova stepenica može da se složi od n novčića, ako k-ti red traži k.",
   "topics": [
    "Binary search",
    "Math"
   ],
   "techniques": [
    "Arithmetic series",
    "Binary search on the answer",
    "Newton's method",
    "Simulation"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "const",
    "f64",
    "i64::from",
    "leading_zeros and ilog2",
    "unsigned_abs"
   ],
   "best": "Formula sa korenom",
   "chosen": [
    "Arithmetic series"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Red po red",
    "Binarna pretraga",
    "Njutnova metoda",
    "Formula sa korenom"
   ],
   "lang": "rust"
  },
  {
   "number": 442,
   "title": "Find All Duplicates in an Array",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-all-duplicates-in-an-array/",
   "page": "problems/leetcode_0442_find_all_duplicates_in_an_array/index.html",
   "date": "2026-12-30",
   "card": "bez-duplikata",
   "summary": "U nizu brojeva od 1 do n, gde se svaki javlja jednom ili dvaput, nađi sve koji se javljaju dvaput, bez dodatne memorije.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Cyclic sort",
    "Direct addressing",
    "In-place modification",
    "Sign as a marker",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "mem::replace",
    "swap and reverse",
    "windows"
   ],
   "best": "Oznaka u znaku broja",
   "chosen": [
    "In-place modification",
    "Sign as a marker"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sortiranje",
    "Tabela viđenih",
    "Svaki na svoje mesto",
    "Oznaka u znaku broja"
   ],
   "lang": "rust"
  },
  {
   "number": 443,
   "title": "String Compression",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/string-compression/",
   "page": "problems/leetcode_0443_string_compression/index.html",
   "date": "2026-12-30",
   "card": "grupisanje",
   "summary": "Zameni svaku grupu istih susednih znakova znakom i dužinom, u istom nizu.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Auxiliary array",
    "Grouping consecutive runs",
    "In-place modification",
    "Read and write pointers",
    "Shifting values",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "char::from",
    "chunk_by",
    "rev",
    "splice",
    "take_while",
    "zip"
   ],
   "best": "Čitanje i pisanje",
   "chosen": [
    "Grouping consecutive runs",
    "In-place modification",
    "Read and write pointers",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Zamena u nizu",
    "Nov tekst, pa prepis",
    "Čitanje i pisanje"
   ],
   "lang": "rust"
  },
  {
   "number": 444,
   "title": "Sequence Reconstruction",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sequence-reconstruction/",
   "page": "problems/leetcode_0444_sequence_reconstruction/index.html",
   "date": "2026-12-30",
   "card": "redosled-zavisnosti",
   "summary": "Da li je zadati redosled jedini koji sledi iz nizova izvučenih iz njega.",
   "topics": [
    "Array",
    "Graph",
    "Subsequence and subarray",
    "Topological sort"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Kahn's algorithm",
    "Prefix sums"
   ],
   "structures": [
    "Graph",
    "Vec"
   ],
   "rust": [
    "any and all",
    "flat_map",
    "windows",
    "zip"
   ],
   "best": "Susedni parovi",
   "chosen": [
    "Direct addressing"
   ],
   "time": "O(n + L)",
   "space": "O(n)",
   "solutions": [
    "Pokušaj zamene",
    "Kanov algoritam",
    "Susedni parovi"
   ],
   "lang": "rust"
  },
  {
   "number": 445,
   "title": "Add Two Numbers II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/add-two-numbers-ii/",
   "page": "problems/leetcode_0445_add_two_numbers_2/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: velike brojeve sabira gotova biblioteka, a cifre se u programu ne drže u povezanoj listi",
   "summary": "Saberi dva broja zapisana kao povezane liste cifara, od najviše ka najnižoj.",
   "topics": [
    "Linked list",
    "Math",
    "Recursion",
    "Stack"
   ],
   "techniques": [
    "Carry propagation",
    "Digit by digit",
    "Dummy head node",
    "In-place modification",
    "Length alignment",
    "Recursion",
    "Reversing a linked list"
   ],
   "structures": [
    "Linked list",
    "Stack",
    "Vec"
   ],
   "rust": [
    "as_deref_mut",
    "let else",
    "match guards",
    "&mut Option",
    "? operator",
    "Option<Box<T>>",
    "push and pop",
    "take",
    "while let"
   ],
   "best": "Pogled preko devetki",
   "chosen": [
    "Carry propagation",
    "Dummy head node",
    "In-place modification",
    "Length alignment"
   ],
   "time": "O(m + n)",
   "space": "O(1)",
   "solutions": [
    "Dva steka",
    "Rekurzija",
    "Obrtanje obe liste",
    "Pogled preko devetki"
   ],
   "lang": "rust"
  },
  {
   "number": 446,
   "title": "Arithmetic Slices II - Subsequence",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/arithmetic-slices-ii-subsequence/",
   "page": "problems/leetcode_0446_arithmetic_slices_2/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: broj svih podnizova sa stalnim korakom se u programima ne traži; za merenja u jednakom razmaku je dovoljan neprekidan deo (kartica najduzi-deo)",
   "summary": "Broj podnizova od bar tri člana sa istim korakom, kad članovi smeju da se preskaču.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backtracking",
    "Brute force",
    "Coordinate compression",
    "Dynamic programming",
    "Hash table",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "dedup",
    "entry",
    "i64::from",
    "partition_point",
    "with_capacity",
    "zip"
   ],
   "best": "Tabela po vrednostima",
   "chosen": [
    "Coordinate compression",
    "Dynamic programming",
    "Two pointers"
   ],
   "time": "O(n²)",
   "space": "O(n²)",
   "solutions": [
    "Nabrajanje",
    "Tabela koraka",
    "Tabela po vrednostima"
   ],
   "lang": "rust"
  },
  {
   "number": 447,
   "title": "Number of Boomerangs",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/number-of-boomerangs/",
   "page": "problems/leetcode_0447_number_of_boomerangs/index.html",
   "date": "2026-12-30",
   "card": "grupisanje",
   "summary": "Izbroj uređene trojke tačaka u kojima je prva jednako udaljena od druge dve.",
   "topics": [
    "Array",
    "Hash table",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Grouping consecutive runs",
    "Hash table",
    "Sorting"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "chunk_by",
    "entry",
    "with_capacity",
    "wrapping_add",
    "zip"
   ],
   "best": "Jedna tabela sa pečatom",
   "chosen": [
    "Counting",
    "Hash table"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Sve trojke",
    "Uređivanje rastojanja",
    "HashMap za svaki vrh",
    "Jedna tabela sa pečatom"
   ],
   "lang": "rust"
  },
  {
   "number": 448,
   "title": "Find All Numbers Disappeared in an Array",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/",
   "page": "problems/leetcode_0448_find_all_numbers_disappeared_in_an_array/index.html",
   "date": "2026-12-30",
   "card": "slobodan-broj",
   "summary": "U nizu od n brojeva od 1 do n, sa ponavljanjima, nađi sve brojeve kojih nema, bez dodatne memorije.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Cyclic sort",
    "Direct addressing",
    "In-place modification",
    "Read and write pointers",
    "Sign as a marker"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "truncate",
    "unsigned_abs",
    "zip"
   ],
   "best": "Oznaka u znaku broja",
   "chosen": [
    "In-place modification",
    "Read and write pointers",
    "Sign as a marker"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skup",
    "Tabela viđenih",
    "Svaki na svoje mesto",
    "Oznaka u znaku broja"
   ],
   "lang": "rust"
  },
  {
   "number": 449,
   "title": "Serialize and Deserialize BST",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/serialize-and-deserialize-bst/",
   "page": "problems/leetcode_0449_serialize_and_deserialize_bst/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Stablo pretrage pretvori u što kraći tekst, i iz njega vrati isto stablo.",
   "topics": [
    "Binary search tree",
    "Strings"
   ],
   "techniques": [
    "Bit packing",
    "Monotonic stack",
    "Recursion",
    "Serialization",
    "Tree from traversals",
    "Tree traversal"
   ],
   "structures": [
    "Binary search tree",
    "Stack",
    "String"
   ],
   "rust": [
    "as_bytes",
    "borrow and borrow_mut",
    "char::from",
    "chunks_exact",
    "clone",
    "extend",
    "format!",
    "impl and methods",
    "impl Iterator",
    "is_some_and and is_none_or",
    "let else",
    "? operator",
    "parse",
    "peekable",
    "push and pop",
    "Rc and RefCell",
    "split",
    "while let"
   ],
   "best": "Dva bajta i stek",
   "chosen": [
    "Bit packing",
    "Monotonic stack",
    "Serialization"
   ],
   "time": "O(n)",
   "space": "O(h)",
   "solutions": [
    "Oznake za prazno",
    "Granice",
    "Dva bajta i stek"
   ],
   "lang": "rust"
  },
  {
   "number": 450,
   "title": "Delete Node in a BST",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/delete-node-in-a-bst/",
   "page": "problems/leetcode_0450_delete_node_in_a_bst/index.html",
   "date": "2026-12-30",
   "card": "stablo",
   "summary": "Izbaci jednu vrednost iz stabla pretrage tako da ono ostane stablo pretrage.",
   "topics": [
    "Binary search tree",
    "Recursion"
   ],
   "techniques": [
    "Binary search",
    "In-place modification",
    "Recursion",
    "Tree successor"
   ],
   "structures": [
    "Binary search tree"
   ],
   "rust": [
    "as_mut and as_ref",
    "borrow and borrow_mut",
    "clone",
    "let else",
    "match",
    "? operator",
    "Rc and RefCell",
    "take"
   ],
   "best": "Prevezivanje sledbenika",
   "chosen": [
    "In-place modification",
    "Tree successor"
   ],
   "time": "O(h)",
   "space": "O(1)",
   "solutions": [
    "Prepis vrednosti",
    "Kačenje levog podstabla",
    "Prevezivanje sledbenika"
   ],
   "lang": "rust"
  },
  {
   "number": 451,
   "title": "Sort Characters By Frequency",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/sort-characters-by-frequency/",
   "page": "problems/leetcode_0451_sort_characters_by_frequency/index.html",
   "date": "2026-12-30",
   "card": "grupisanje",
   "summary": "Preuređivanje teksta tako da češći znakovi idu pre ređih, a isti stoje zajedno.",
   "topics": [
    "Hash table",
    "Sorting",
    "Strings"
   ],
   "techniques": [
    "Counting",
    "Direct addressing",
    "Sorting",
    "Value buckets"
   ],
   "structures": [
    "Array",
    "String"
   ],
   "rust": [
    "enumerate",
    "resize",
    "rev",
    "Reverse",
    "sort_unstable_by_key",
    "String::from_utf8",
    "with_capacity"
   ],
   "best": "Uređivanje različitih znakova",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Sorting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Uređivanje celog teksta",
    "Kante po broju pojavljivanja",
    "Uređivanje različitih znakova"
   ],
   "lang": "rust"
  },
  {
   "number": 452,
   "title": "Minimum Number of Arrows to Burst Balloons",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",
   "page": "problems/leetcode_0452_minimum_number_of_arrows_to_burst_balloons/index.html",
   "date": "2026-12-30",
   "card": "najvece-istovremeno",
   "summary": "Najmanji broj uspravnih strela koje probijaju sve balone, zadate početkom i krajem na osi.",
   "topics": [
    "Array",
    "Greedy",
    "Intervals"
   ],
   "techniques": [
    "Dynamic programming",
    "Greedy",
    "Interval scheduling",
    "Repeated passes",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "match guards",
    "retain",
    "sort_unstable_by_key",
    "while let"
   ],
   "best": "Uvek u najraniji kraj",
   "chosen": [
    "Greedy",
    "Interval scheduling",
    "Sorting"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Najviše razdvojenih balona",
    "Ponovljena potraga za najranijim krajem",
    "Po početku, uz zajednički deo grupe",
    "Uvek u najraniji kraj"
   ],
   "lang": "rust"
  },
  {
   "number": 453,
   "title": "Minimum Moves to Equal Array Elements",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-moves-to-equal-array-elements/",
   "page": "problems/leetcode_0453_minimum_moves_to_equal_array_elements/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: posle zapažanja ostaje zbir umanjen za n puta najmanji, a potez u kom rastu svi osim jednog se u stvarnim programima ne sreće",
   "summary": "Najmanje poteza da svi brojevi budu jednaki, kad u svakom porastu svi osim jednog.",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Simulation",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "enumerate",
    "i32::MIN and i32::MAX",
    "i64::from",
    "wrapping_add"
   ],
   "best": "Zbir minus n puta najmanji",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Potez po potez",
    "Uređivanje i stepenici",
    "Zbir minus n puta najmanji"
   ],
   "lang": "rust"
  },
  {
   "number": 454,
   "title": "4Sum II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/4sum-ii/",
   "page": "problems/leetcode_0454_four_sum_2/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Koliko izbora po jednog mesta iz četiri niza ima zbir nula.",
   "topics": [
    "Array",
    "Hash table"
   ],
   "techniques": [
    "Brute force",
    "Complement lookup",
    "Meet in the middle",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "entry",
    "extend",
    "Hasher and BuildHasherDefault",
    "with_capacity"
   ],
   "best": "Dve polovine i tabela",
   "chosen": [
    "Complement lookup",
    "Meet in the middle"
   ],
   "time": "O(n²)",
   "space": "O(n²)",
   "solutions": [
    "Četiri petlje",
    "Tri petlje i tabela",
    "Uređeni zbirovi",
    "Dve polovine i tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 455,
   "title": "Assign Cookies",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/assign-cookies/",
   "page": "problems/leetcode_0455_assign_cookies/index.html",
   "date": "2026-12-30",
   "card": "najmanji-dovoljan",
   "summary": "Najveći broj dece koja mogu da dobiju kolač bar onoliki koliki traže.",
   "topics": [
    "Array",
    "Greedy",
    "Sorting"
   ],
   "techniques": [
    "Greedy",
    "Quickselect",
    "Repeated passes",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "BTreeMap",
    "Vec"
   ],
   "rust": [
    "if let",
    "match guards",
    "max_by_key",
    "swap_remove"
   ],
   "best": "Uredi oba, pa dva pokazivača",
   "chosen": [
    "Greedy",
    "Quickselect",
    "Sorting",
    "Two pointers"
   ],
   "time": "O(m + n log n)",
   "space": "O(log n)",
   "solutions": [
    "Svaki kolač traži najzahtevnije dete",
    "Najmanji dovoljan iz uređene mape",
    "Uredi oba, pa dva pokazivača"
   ],
   "lang": "rust"
  },
  {
   "number": 456,
   "title": "132 Pattern",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/132-pattern/",
   "page": "problems/leetcode_0456_132_pattern/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: pitanje da li negde postoji raspored mali, veliki, srednji se u programima skoro ne sreće; najveći rast ili pad kroz vreme je na kartici najveci-rast",
   "summary": "Postoje li u nizu tri broja redom kao 1, 3, 2: najmanji, najveći, pa strogo srednji.",
   "topics": [
    "Array",
    "Stack",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "In-place modification",
    "Monotonic stack",
    "Prefix maxima"
   ],
   "structures": [
    "BTreeSet",
    "Stack",
    "Vec"
   ],
   "rust": [
    "any and all",
    "i32::MIN and i32::MAX",
    "rev",
    "zip"
   ],
   "best": "Monotoni stek zdesna",
   "chosen": [
    "In-place modification",
    "Monotonic stack"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Sve trojke",
    "Najmanji levo",
    "Najmanji levo i uređen skup desno",
    "Monotoni stek zdesna"
   ],
   "lang": "rust"
  },
  {
   "number": 457,
   "title": "Circular Array Loop",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/circular-array-loop/",
   "page": "problems/leetcode_0457_circular_array_loop/index.html",
   "date": "2026-12-30",
   "card": "krug-u-lancu",
   "summary": "Postoji li u kružnom nizu skokova krug od bar dva mesta, sav u istom smeru.",
   "topics": [
    "Array",
    "Graph",
    "Modular arithmetic"
   ],
   "techniques": [
    "Brute force",
    "In-place modification",
    "Pigeonhole principle",
    "Slow and fast pointers",
    "Three-color DFS"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "const",
    "div_euclid",
    "while let"
   ],
   "best": "Oznaka obilaska",
   "chosen": [
    "In-place modification",
    "Three-color DFS"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Iz svakog mesta",
    "Spori i brzi pokazivač",
    "Oznaka obilaska"
   ],
   "lang": "rust"
  },
  {
   "number": 458,
   "title": "Poor Pigs",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/poor-pigs/",
   "page": "problems/leetcode_0458_poor_pigs/index.html",
   "date": "2026-12-30",
   "card": "prva-promena-odgovora",
   "summary": "Najmanji broj životinja sa kojim se za zadato vreme nađe jedna otrovna kofa.",
   "topics": [
    "Binomial coefficients",
    "Math"
   ],
   "techniques": [
    "Dynamic programming",
    "Information-theoretic lower bound"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "f64",
    "i64::from"
   ],
   "best": "Množenje u petlji",
   "chosen": [
    "Information-theoretic lower bound"
   ],
   "time": "O(log n)",
   "space": "O(1)",
   "solutions": [
    "Logaritam",
    "Tabela po krugovima",
    "Množenje u petlji"
   ],
   "lang": "rust"
  },
  {
   "number": 459,
   "title": "Repeated Substring Pattern",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/repeated-substring-pattern/",
   "page": "problems/leetcode_0459_repeated_substring_pattern/index.html",
   "date": "2026-12-30",
   "card": "tekst-u-tekstu",
   "summary": "Da li je tekst jedan njegov deo, ponovljen dva ili više puta.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Doubling",
    "Knuth-Morris-Pratt",
    "Trial division"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "repeat",
    "Slice",
    "str::find",
    "with_capacity"
   ],
   "best": "Samo prosti delioci",
   "chosen": [
    "Trial division"
   ],
   "time": "O(n · ω(n))",
   "space": "O(1)",
   "solutions": [
    "Svaki delilac",
    "Udvojen tekst",
    "Knut-Moris-Prat",
    "Samo prosti delioci"
   ],
   "lang": "rust"
  },
  {
   "number": 460,
   "title": "LFU Cache",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/lfu-cache/",
   "page": "problems/leetcode_0460_lfu_cache/index.html",
   "date": "2026-12-30",
   "card": "lru-kes",
   "summary": "Keš ograničene veličine koji izbacuje najređe korišćen ključ, a među jednakima najdavnije korišćen, u O(1).",
   "topics": [
    "Hash table",
    "LFU cache",
    "Linked list"
   ],
   "techniques": [
    "Counting",
    "Direct addressing",
    "Dummy head node"
   ],
   "structures": [
    "BTreeSet",
    "Doubly linked list",
    "HashMap",
    "LFU cache",
    "Vec"
   ],
   "rust": [
    "impl and methods",
    "let else",
    "max_by_key",
    "with_capacity"
   ],
   "best": "Liste po broju korišćenja",
   "chosen": [
    "Counting",
    "Direct addressing",
    "Dummy head node"
   ],
   "time": "O(1)",
   "space": "O(n + q)",
   "solutions": [
    "Mapa i prolaz pri izbacivanju",
    "Mapa i uređen skup",
    "Liste po broju korišćenja"
   ],
   "lang": "rust"
  },
  {
   "number": 461,
   "title": "Hamming Distance",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/hamming-distance/",
   "page": "problems/leetcode_0461_hamming_distance/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ceo posao je jedan red, XOR i gotova metoda count_ones",
   "summary": "Na koliko mesta se razlikuju binarni zapisi dva broja.",
   "topics": [
    "Binary representation",
    "Bit manipulation",
    "Hamming distance"
   ],
   "techniques": [
    "Clearing the lowest set bit",
    "Digit by digit",
    "XOR"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts",
    "trailing_zeros and count_ones"
   ],
   "best": "XOR i count_ones",
   "chosen": [
    "XOR"
   ],
   "time": "O(log w)",
   "space": "O(1)",
   "solutions": [
    "Bit po bit",
    "XOR i brisanje najnižeg bita",
    "XOR i count_ones"
   ],
   "lang": "rust"
  },
  {
   "number": 462,
   "title": "Minimum Moves to Equal Array Elements II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/minimum-moves-to-equal-array-elements-ii/",
   "page": "problems/leetcode_0462_minimum_moves_to_equal_array_elements_2/index.html",
   "date": "2026-12-30",
   "card": "najveci-k",
   "summary": "Najmanje koraka da svi brojevi budu jednaki, kad se jedan broj u potezu poveća ili smanji za jedan.",
   "topics": [
    "Array",
    "Math",
    "Median",
    "Sorting"
   ],
   "techniques": [
    "Brute force",
    "Dutch national flag",
    "Quickselect",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "abs_diff",
    "i64::from",
    "Ordering",
    "Slice patterns",
    "sum and product",
    "swap and reverse",
    "while let",
    "wrapping_add"
   ],
   "best": "select_nth_unstable",
   "chosen": [
    "Quickselect"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Svaki cilj",
    "Uređivanje i dva kraja",
    "Podela oko pivota",
    "select_nth_unstable"
   ],
   "lang": "rust"
  },
  {
   "number": 463,
   "title": "Island Perimeter",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/island-perimeter/",
   "page": "problems/leetcode_0463_island_perimeter/index.html",
   "date": "2026-12-30",
   "card": "povezane-oblasti",
   "summary": "Dužina obale jedinog ostrva na mreži kopna i vode.",
   "topics": [
    "Array",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Counting",
    "Depth-first search",
    "Flood fill",
    "Simulation"
   ],
   "structures": [
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "get",
    "if let",
    "let else",
    "position",
    "sum and product",
    "while let",
    "windows",
    "wrapping_add",
    "zip"
   ],
   "best": "4 · polja − 2 · parovi",
   "chosen": [
    "Counting"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Obilazak ostrva",
    "Četiri suseda",
    "4 · polja − 2 · parovi"
   ],
   "lang": "rust"
  },
  {
   "number": 464,
   "title": "Can I Win",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/can-i-win/",
   "page": "problems/leetcode_0464_can_i_win/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: igra za dvoje sa potpunom pretragom; u programima se ne sreće, a tabela po skupovima je opšta tehnika bez gotovog koda koji bi se preneo",
   "summary": "Dvoje naizmenično uzimaju različite brojeve od 1 do n i sabiraju ih. Da li onaj ko počinje može sigurno prvi da stigne do cilja?",
   "topics": [
    "Bit manipulation",
    "Dynamic programming",
    "Game theory"
   ],
   "techniques": [
    "Arithmetic series",
    "Backtracking",
    "Bitmask",
    "Bitmask DP",
    "Bit packing",
    "Clearing the lowest set bit",
    "Memoization",
    "Minimax",
    "Pruning"
   ],
   "structures": [
    "Bitmask",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "enumerate",
    "impl and methods",
    "rev",
    "take",
    "trailing_zeros and count_ones"
   ],
   "best": "Tabela u bitovima",
   "chosen": [
    "Bitmask DP",
    "Bit packing"
   ],
   "time": "O(n · 2ⁿ / 64)",
   "space": "O(2ⁿ / 64)",
   "solutions": [
    "Vraćanje unazad",
    "Pamćenje skupa",
    "Tabela u bitovima"
   ],
   "lang": "rust"
  },
  {
   "number": 465,
   "title": "Optimal Account Balancing",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/optimal-account-balancing/",
   "page": "problems/leetcode_0465_optimal_account_balancing/index.html",
   "date": "2026-12-30",
   "card": "poravnanje-dugova",
   "summary": "Iz spiska ko je kome dao novac nađi najmanji broj novih plaćanja posle kojih niko nikome ne duguje.",
   "topics": [
    "Bit manipulation",
    "Dynamic programming",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Bitmask DP",
    "Clearing the lowest set bit",
    "Complement lookup",
    "Greedy",
    "Pruning",
    "Skipping duplicates"
   ],
   "structures": [
    "Bitmask",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "let else",
    "match",
    "position",
    "push and pop",
    "swap_remove",
    "trailing_zeros and count_ones",
    "with_capacity"
   ],
   "best": "Koliko puta nula",
   "chosen": [
    "Bitmask DP",
    "Complement lookup"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(2ⁿ)",
   "solutions": [
    "Vraćanje unazad",
    "Grupa po grupa",
    "Koliko puta nula"
   ],
   "lang": "rust"
  },
  {
   "number": 466,
   "title": "Count The Repetitions",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/count-the-repetitions/",
   "page": "problems/leetcode_0466_count_the_repetitions/index.html",
   "date": "2026-12-30",
   "card": "krug-u-lancu",
   "summary": "Koliko puta zaredom ponovljena reč s2 može da se dobije brisanjem slova iz ponovljene reči s1.",
   "topics": [
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backward DP",
    "Binary lifting",
    "Cycle and stride",
    "Doubling",
    "Greedy",
    "Pigeonhole principle",
    "Simulation"
   ],
   "structures": [
    "Array",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "const",
    "if let",
    "partition_point",
    "rev",
    "with_capacity"
   ],
   "best": "Skok na sledeće slovo, reč po reč s2",
   "chosen": [
    "Backward DP",
    "Cycle and stride",
    "Greedy",
    "Pigeonhole principle"
   ],
   "time": "O(m · n)",
   "space": "O(n)",
   "solutions": [
    "Slovo po slovo",
    "Ponavljanje po kopijama s1",
    "Skokovi po stepenima dvojke",
    "Skok na sledeće slovo, reč po reč s2"
   ],
   "lang": "rust"
  },
  {
   "number": 467,
   "title": "Unique Substrings in Wraparound String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/unique-substrings-in-wraparound-string/",
   "page": "problems/leetcode_0467_unique_substrings_in_wraparound_string/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: broji različite tekstove koji idu azbukom u krug, a to se van zagonetki ne traži; niz uzastopnih vrednosti je već na kartici najduzi-deo",
   "summary": "Koliko različitih neprekidnih delova reči ide azbukom, kad posle z opet dolazi a.",
   "topics": [
    "Dynamic programming",
    "Strings",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Dynamic programming",
    "Grouping consecutive runs",
    "Hash table",
    "Repeated passes"
   ],
   "structures": [
    "Array",
    "HashSet",
    "String"
   ],
   "rust": [
    "as_bytes",
    "chain",
    "chunk_by",
    "Slice",
    "sum and product"
   ],
   "best": "Najduži po završnom slovu",
   "chosen": [
    "Direct addressing",
    "Dynamic programming"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skup svih delova",
    "Najduži po završnom slovu",
    "Deonice po početnom slovu"
   ],
   "lang": "rust"
  },
  {
   "number": 468,
   "title": "Validate IP Address",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/validate-ip-address/",
   "page": "problems/leetcode_0468_validate_ip_address/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: u programu adresu čita IpAddr iz standardne biblioteke, koji usput da i vrednost; ručna provera odbija skraćene IPv6 adrese, a one su u praksi najčešće",
   "summary": "Da li je tekst IPv4 adresa, IPv6 adresa bez skraćivanja, ili nijedno?",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Finite automaton",
    "Simulation"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "IpAddr",
    "is_ascii_alphanumeric",
    "match",
    "parse",
    "split"
   ],
   "best": "Jedan prolaz",
   "chosen": [
    "Finite automaton"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Podela na delove",
    "Jedan prolaz",
    "Ipv4Addr i Ipv6Addr"
   ],
   "lang": "rust"
  },
  {
   "number": 469,
   "title": "Convex Polygon",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/convex-polygon/",
   "page": "problems/leetcode_0469_convex_polygon/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: rad sa oblicima u programu radi biblioteka za geometriju ili sama baza (PostGIS), koje uz konveksnost provere i da se stranice ne seku; ova provera se na to oslanja, a stvarni podaci to ne garantuju",
   "summary": "Da li je prost poligon, zadat redom temena, bez udubljenja?",
   "topics": [
    "Array",
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Convex hull",
    "Cross product",
    "Sorting"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "let else",
    "push and pop",
    "rev",
    "Slice",
    "Slice patterns",
    "while let"
   ],
   "best": "Znak skretanja",
   "chosen": [
    "Cross product"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Prava kroz svaku stranicu",
    "Konveksni omotač",
    "Znak skretanja"
   ],
   "lang": "rust"
  },
  {
   "number": 470,
   "title": "Implement Rand10() Using Rand7()",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/implement-rand10-using-rand7/",
   "page": "problems/leetcode_0470_implement_rand10_using_rand7/index.html",
   "date": "2026-12-30",
   "card": "slucajan-clan",
   "summary": "Od funkcije koja daje slučajan broj od 1 do 7 napravi onu koja daje od 1 do 10, svaki sa istom šansom.",
   "topics": [
    "Math",
    "Random numbers"
   ],
   "techniques": [
    "Digit by digit",
    "Rejection sampling"
   ],
   "structures": [
    "Matrix"
   ],
   "rust": [
    "impl Fn"
   ],
   "best": "Višak se koristi",
   "chosen": [
    "Digit by digit",
    "Rejection sampling"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Dva puta pet",
    "Tabela 7 × 7",
    "Višak se koristi"
   ],
   "lang": "rust"
  },
  {
   "number": 471,
   "title": "Encode String with Shortest Length",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/encode-string-with-shortest-length/",
   "page": "problems/leetcode_0471_encode_string_with_shortest_length/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: sažimanje teksta u stvarnom programu radi gotova biblioteka (zlib, zstd), koja nađe i ponavljanja koja nisu jedno do drugog; opšti oblik, najbolja podela dela niza, objašnjen je na stranici pojma Interval DP",
   "summary": "Zapiši tekst što kraće, uz k[deo] za deo ponovljen k puta zaredom.",
   "topics": [
    "Dynamic programming",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Doubling",
    "Dynamic programming",
    "Interval DP",
    "Knuth-Morris-Pratt",
    "Recursion"
   ],
   "structures": [
    "Matrix",
    "String",
    "Vec"
   ],
   "rust": [
    "format!",
    "repeat",
    "rev",
    "split_at_mut",
    "step_by",
    "str::find",
    "zip"
   ],
   "best": "Prvi komad i tabela prefiksa",
   "chosen": [
    "Interval DP",
    "Knuth-Morris-Pratt"
   ],
   "time": "O(n³)",
   "space": "O(n²)",
   "solutions": [
    "Sve podele",
    "Tabela i svaka jedinica",
    "Tabela i udvojen deo",
    "Prvi komad i tabela prefiksa"
   ],
   "lang": "rust"
  },
  {
   "number": 472,
   "title": "Concatenated Words",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/concatenated-words/",
   "page": "problems/leetcode_0472_concatenated_words/index.html",
   "date": "2026-12-30",
   "card": "rastavljanje-na-reci",
   "summary": "Nađi reči sa spiska koje su sastavljene od bar dve druge sa istog spiska.",
   "topics": [
    "Dynamic programming",
    "Strings",
    "Trie"
   ],
   "techniques": [
    "Depth-first search",
    "DP over prefixes",
    "Memoization",
    "Recursion",
    "Sorting",
    "Trie"
   ],
   "structures": [
    "HashSet",
    "String",
    "Trie",
    "Vec"
   ],
   "rust": [
    "any and all",
    "match",
    "resize",
    "split_at"
   ],
   "best": "Trie prostih reči",
   "chosen": [
    "DP over prefixes",
    "Trie"
   ],
   "time": "O(n log n + D · L)",
   "space": "O(D)",
   "solutions": [
    "Skup i DP po mestima",
    "Po dužini, sa pamćenjem",
    "Trie prostih reči"
   ],
   "lang": "rust"
  },
  {
   "number": 473,
   "title": "Matchsticks to Square",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/matchsticks-to-square/",
   "page": "problems/leetcode_0473_matchsticks_to_square/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Da li od svih datih štapića, bez lomljenja, može da se složi kvadrat.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Subsets"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Bitmask DP",
    "Complement lookup",
    "Dynamic programming",
    "Memoization",
    "Pruning",
    "Skipping duplicates"
   ],
   "structures": [
    "Bitmask",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "impl and methods",
    "let else",
    "trailing_zeros and count_ones"
   ],
   "best": "Strana po strana, uz pamćenje",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Bitmask DP",
    "Memoization",
    "Pruning",
    "Skipping duplicates"
   ],
   "time": "O(n · 2ⁿ)",
   "space": "O(2ⁿ)",
   "solutions": [
    "Vraćanje unazad",
    "Tabela po skupovima",
    "Strane, pa polovine",
    "Strana po strana, uz pamćenje"
   ],
   "lang": "rust"
  },
  {
   "number": 474,
   "title": "Ones and Zeroes",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/ones-and-zeroes/",
   "page": "problems/leetcode_0474_ones_and_zeroes/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Najviše tekstova koji zajedno ne prelaze zadat broj nula i zadat broj jedinica.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Strings"
   ],
   "techniques": [
    "Backtracking",
    "Dynamic programming",
    "Knapsack",
    "Pruning",
    "Rolling array"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "rev",
    "Slice",
    "zip"
   ],
   "best": "Jedna tabela, unazad",
   "chosen": [
    "Dynamic programming",
    "Knapsack",
    "Rolling array"
   ],
   "time": "O(k · m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Uzmi ili preskoči",
    "Sloj za svaki tekst",
    "Jedna tabela, unazad"
   ],
   "lang": "rust"
  },
  {
   "number": 475,
   "title": "Heaters",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/heaters/",
   "page": "problems/leetcode_0475_heaters/index.html",
   "date": "2026-12-30",
   "card": "najblizi-dogadjaj",
   "summary": "Najmanji zajednički poluprečnik grejalica uz koji nijedna kuća nije hladna.",
   "topics": [
    "Array",
    "Binary search",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Binary search on the answer",
    "Brute force",
    "Sorting",
    "Two pointers"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "any and all",
    "get",
    "i32::MIN and i32::MAX",
    "match",
    "partition_point"
   ],
   "best": "Uređene grejalice i binarna pretraga",
   "chosen": [
    "Binary search",
    "Sorting"
   ],
   "time": "O((m + n) log n)",
   "space": "O(1)",
   "solutions": [
    "Svaka kuća sa svakom grejalicom",
    "Uređene grejalice i binarna pretraga",
    "Oba niza uređena, dva pokazivača",
    "Binarna pretraga po poluprečniku"
   ],
   "lang": "rust"
  },
  {
   "number": 476,
   "title": "Number Complement",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/number-complement/",
   "page": "problems/leetcode_0476_number_complement/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ceo posao su maska i jedan XOR, a u programima se širina polja obično zna unapred, pa se ne traži iz broja",
   "summary": "Broj koji se dobije kad se u binarnom zapisu svaka cifra okrene, bez vodećih nula.",
   "topics": [
    "Binary representation",
    "Bit manipulation"
   ],
   "techniques": [
    "Digit by digit",
    "Doubling",
    "XOR"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts",
    "leading_zeros and ilog2"
   ],
   "best": "Maska iz vodećih nula",
   "chosen": [
    "XOR"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Bit po bit",
    "Maska pomeranjima",
    "Maska iz vodećih nula"
   ],
   "lang": "rust"
  },
  {
   "number": 477,
   "title": "Total Hamming Distance",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/total-hamming-distance/",
   "page": "problems/leetcode_0477_total_hamming_distance/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zbir razlika bitova po svim parovima se u programima skoro ne traži; ideja da se zbir po parovima čita po kolonama je na stranici pojma Counting bits by position",
   "summary": "Zbir Hamingovih rastojanja svih parova brojeva iz niza.",
   "topics": [
    "Array",
    "Bit manipulation",
    "Hamming distance"
   ],
   "techniques": [
    "Bit packing",
    "Brute force",
    "Counting bits by position",
    "XOR"
   ],
   "structures": [
    "Binary representation"
   ],
   "rust": [
    "Bit shifts",
    "chunks",
    "fold",
    "from_be_bytes and to_be_bytes",
    "sum and product",
    "trailing_zeros and count_ones",
    "wrapping_add"
   ],
   "best": "Četiri brojača u jednom broju",
   "chosen": [
    "Bit packing",
    "Counting bits by position"
   ],
   "time": "O(n · w)",
   "space": "O(1)",
   "solutions": [
    "XOR i count_ones za svaki par",
    "Jedinice puta nule, mesto po mesto",
    "Četiri brojača u jednom broju"
   ],
   "lang": "rust"
  },
  {
   "number": 478,
   "title": "Generate Random Point in a Circle",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/generate-random-point-in-a-circle/",
   "page": "problems/leetcode_0478_generate_random_point_in_a_circle/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ravnomerna tačka u krugu treba u grafici i simulacijama, i tamo su to dva reda koda; u programima nad podacima se ne sreće",
   "summary": "Klasa koja za zadat krug vraća slučajne tačke iz njega, tako da delovi iste površine imaju istu šansu.",
   "topics": [
    "Math",
    "Random numbers"
   ],
   "techniques": [
    "Inverse transform sampling",
    "Rejection sampling"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "f64",
    "impl and methods",
    "wrapping_add"
   ],
   "best": "Odbacivanje iz kvadrata",
   "chosen": [
    "Rejection sampling"
   ],
   "time": "O(1)",
   "space": "O(1)",
   "solutions": [
    "Odbacivanje iz kvadrata",
    "Ugao i koren",
    "Kvadrat u krug"
   ],
   "lang": "rust"
  },
  {
   "number": 479,
   "title": "Largest Palindrome Product",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/largest-palindrome-product/",
   "page": "problems/leetcode_0479_largest_palindrome_product/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: najveći palindrom među proizvodima je zagonetka o ciframa, i u stvarnim programima se ne sreće",
   "summary": "Najveći palindrom koji je proizvod dva broja od po n cifara, po modulu 1337.",
   "topics": [
    "Math",
    "Palindrome"
   ],
   "techniques": [
    "Brute force",
    "Digit by digit",
    "Quadratic equation",
    "Trial division"
   ],
   "structures": [
    "Array"
   ],
   "rust": [
    "f64",
    "pow",
    "rev"
   ],
   "best": "Delovi koji fale do 10ⁿ, i jedna jednačina",
   "chosen": [
    "Digit by digit",
    "Quadratic equation"
   ],
   "time": "O(10^(n/2))",
   "space": "O(1)",
   "solutions": [
    "Svi parovi činilaca",
    "Palindromi od najvećeg, uz probu činilaca",
    "Delovi koji fale do 10ⁿ, i jedna jednačina"
   ],
   "lang": "rust"
  },
  {
   "number": 480,
   "title": "Sliding Window Median",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/sliding-window-median/",
   "page": "problems/leetcode_0480_sliding_window_median/index.html",
   "date": "2026-12-30",
   "card": "klizni-percentil",
   "summary": "Medijana u svakom položaju prozora od k uzastopnih brojeva.",
   "topics": [
    "Array",
    "Median",
    "Sliding window"
   ],
   "techniques": [
    "Binary search",
    "Bit packing",
    "Brute force",
    "Dancing links",
    "Lazy deletion",
    "Sliding window",
    "Sorting",
    "Two heaps"
   ],
   "structures": [
    "BinaryHeap",
    "BTreeSet",
    "Doubly linked list",
    "Vec"
   ],
   "rust": [
    "BinaryHeap",
    "chunks",
    "copy_within",
    "f64",
    "i64::from",
    "is_some_and and is_none_or",
    "mem::swap",
    "partition_point",
    "Reverse",
    "windows",
    "with_capacity",
    "zip"
   ],
   "best": "Liste po blokovima",
   "chosen": [
    "Dancing links",
    "Sorting"
   ],
   "time": "O(n log k)",
   "space": "O(k)",
   "solutions": [
    "Uredi svaki prozor",
    "Uređen prozor",
    "Dva hipa sa lenjim brisanjem",
    "Dva uređena skupa",
    "Liste po blokovima"
   ],
   "lang": "rust"
  },
  {
   "number": 481,
   "title": "Magical String",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/magical-string/",
   "page": "problems/leetcode_0481_magical_string/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: tekst koji opisuje sam sebe je zagonetka; čitanje i pisanje po istom nizu i pakovanje stanja u bitove su na stranicama pojmova",
   "summary": "Koliko jedinica ima među prvih n cifara teksta čije dužine grupa daju njega samog.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Bit packing",
    "Clearing the lowest set bit",
    "Lazy evaluation",
    "Read and write pointers",
    "Repeated passes",
    "Two pointers"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "copy_from_slice",
    "cycle",
    "take",
    "zip"
   ],
   "best": "Čitanje i pisanje",
   "chosen": [
    "Read and write pointers",
    "Two pointers"
   ],
   "time": "O(n)",
   "space": "O(n)",
   "solutions": [
    "Širenje u krugovima",
    "Čitanje i pisanje",
    "Stepenice bez teksta"
   ],
   "lang": "rust"
  },
  {
   "number": 482,
   "title": "License Key Formatting",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/license-key-formatting/",
   "page": "problems/leetcode_0482_license_key_formatting/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: ključ, IBAN i broj kartice su kratki, a grupisanje je red ili dva (chunks ili rchunks, pa join); svaki oblik je dovoljno brz, pa nema metode koju bi trebalo birati",
   "summary": "Zapiši ključ velikim slovima u grupama od po k znakova; samo prva sme da bude kraća.",
   "topics": [
    "Strings"
   ],
   "techniques": [
    "Auxiliary array",
    "Counting"
   ],
   "structures": [
    "String",
    "Vec"
   ],
   "rust": [
    "chunks",
    "extend",
    "join and concat",
    "rev",
    "split_at",
    "String::from_utf8",
    "swap and reverse",
    "to_ascii_lowercase and eq_ignore_ascii_case",
    "truncate"
   ],
   "best": "Od kraja",
   "chosen": [],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Skupljanje pa sečenje",
    "Prva grupa unapred",
    "Od kraja"
   ],
   "lang": "rust"
  },
  {
   "number": 483,
   "title": "Smallest Good Base",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/smallest-good-base/",
   "page": "problems/leetcode_0483_smallest_good_base/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: zapis od samih jedinica u nekoj osnovi se ne traži u stvarnim programima; geometrijski zbir i zaokruživanje korena su na stranicama pojmova",
   "summary": "Najmanja osnova u kojoj su sve cifre broja n jedinice, za n do 10¹⁸.",
   "topics": [
    "Binary search",
    "Math"
   ],
   "techniques": [
    "Binary search on the answer",
    "Brute force",
    "Geometric series"
   ],
   "structures": [
    "String"
   ],
   "rust": [
    "Bit shifts",
    "f64",
    "fold",
    "leading_zeros and ilog2",
    "parse",
    "rev",
    "saturating_mul"
   ],
   "best": "Koren i jedna provera",
   "chosen": [
    "Geometric series"
   ],
   "time": "O(log² n)",
   "space": "O(1)",
   "solutions": [
    "Svaka osnova redom",
    "Pretraga osnove",
    "Koren i jedna provera"
   ],
   "lang": "rust"
  },
  {
   "number": 484,
   "title": "Find Permutation",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/find-permutation/",
   "page": "problems/leetcode_0484_find_permutation/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: redosled zadat samo usponima i padovima se u programima ne traži; obrtanje dela niza u mestu je gotova metoda reverse, a nalaženje uzastopnih deonica je na kartici najduzi-deo",
   "summary": "Najmanji redosled brojeva od 1 do n u kom susedi rastu i opadaju kako tekst kaže. Premium zadatak.",
   "topics": [
    "Array",
    "Lexicographic order",
    "Permutations",
    "Stack",
    "Strings"
   ],
   "techniques": [
    "Brute force",
    "Forward and backward passes",
    "Greedy",
    "Grouping consecutive runs",
    "In-place modification"
   ],
   "structures": [
    "Stack",
    "String",
    "Vec"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "chain",
    "let else",
    "push and pop",
    "rev",
    "rposition",
    "swap and reverse",
    "while let",
    "windows",
    "with_capacity",
    "zip"
   ],
   "best": "Obrtanje deonica",
   "chosen": [
    "Greedy",
    "Grouping consecutive runs",
    "In-place modification"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Proba redosleda po veličini",
    "Stek",
    "Obrtanje deonica",
    "Dva prolaza, bez obrtanja"
   ],
   "lang": "rust"
  },
  {
   "number": 485,
   "title": "Max Consecutive Ones",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/max-consecutive-ones/",
   "page": "problems/leetcode_0485_max_consecutive_ones/index.html",
   "date": "2026-12-30",
   "card": "najduzi-deo",
   "summary": "Koliko najviše jedinica stoji zaredom u nizu nula i jedinica.",
   "topics": [
    "Array"
   ],
   "techniques": [
    "Bit manipulation",
    "Brute force",
    "Counting",
    "Grouping consecutive runs",
    "Sliding window"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "get",
    "if let",
    "rposition",
    "Slice",
    "take_while"
   ],
   "best": "Brojač sa maskom",
   "chosen": [
    "Bit manipulation",
    "Counting"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Od svakog mesta",
    "Brojač koji nula vraća na početak",
    "Brojač sa maskom",
    "Preskakanje"
   ],
   "lang": "rust"
  },
  {
   "number": 486,
   "title": "Predict the Winner",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/predict-the-winner/",
   "page": "problems/leetcode_0486_predict_the_winner/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: igra za dvoje sa krajevima reda; u programima se ne sreće, a tabela po delovima reda je opšta tehnika bez gotovog koda koji bi se preneo",
   "summary": "Dvoje naizmenično uzimaju broj sa levog ili desnog kraja reda. Da li prvi može sigurno da skupi bar koliko i drugi?",
   "topics": [
    "Array",
    "Dynamic programming",
    "Game theory",
    "Recursion"
   ],
   "techniques": [
    "Interval DP",
    "Minimax",
    "Parity",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "Array",
    "Matrix",
    "Vec"
   ],
   "rust": [
    "clone",
    "match",
    "rev",
    "Slice",
    "Slice patterns"
   ],
   "best": "Jedan red i parnost",
   "chosen": [
    "Interval DP",
    "Minimax",
    "Parity",
    "Rolling array"
   ],
   "time": "O(n²)",
   "space": "O(n)",
   "solutions": [
    "Rekurzija",
    "Tabela po delovima",
    "Jedan red i parnost"
   ],
   "lang": "rust"
  },
  {
   "number": 487,
   "title": "Max Consecutive Ones II",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/max-consecutive-ones-ii/",
   "page": "problems/leetcode_0487_max_consecutive_ones_2/index.html",
   "date": "2026-12-30",
   "card": "najduzi-deo",
   "summary": "Koliko najviše jedinica može da stoji zaredom ako se najviše jedna nula okrene. Premium zadatak.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Sliding window"
   ],
   "techniques": [
    "Brute force",
    "Counting",
    "Sliding window",
    "State machine DP"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "const",
    "enumerate",
    "zip"
   ],
   "best": "Dva brojača",
   "chosen": [
    "Counting",
    "State machine DP"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Od svakog mesta",
    "Klizni prozor",
    "Dva brojača"
   ],
   "lang": "rust"
  },
  {
   "number": 488,
   "title": "Zuma Game",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/zuma-game/",
   "page": "problems/leetcode_0488_zuma_game/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: igra sa posebnim pravilom nestajanja; opšti deo, najmanje koraka između dva stanja, već pokriva kartica najmanje-koraka, a donja granica važi samo za ova pravila",
   "summary": "Najmanje kuglica iz ruke kojima se red kuglica isprazni, kad tri ili više istih zaredom nestaju u lancu.",
   "topics": [
    "Dynamic programming",
    "Graph",
    "Strings"
   ],
   "techniques": [
    "Bit packing",
    "Breadth-first search",
    "Depth-first search",
    "Interval DP",
    "Iterative deepening",
    "Memoization",
    "Pruning"
   ],
   "structures": [
    "HashSet",
    "String",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "fold",
    "get",
    "match",
    "Vec::drain"
   ],
   "best": "Dubina sa donjom granicom",
   "chosen": [
    "Bit packing",
    "Depth-first search",
    "Interval DP",
    "Iterative deepening",
    "Memoization",
    "Pruning"
   ],
   "time": "O(k · nᵏ⁺²)",
   "space": "O(k · nᵏ⁻¹)",
   "solutions": [
    "Pretraga u širinu",
    "Širina sa pravilom za mesta",
    "Dubina sa donjom granicom"
   ],
   "lang": "rust"
  },
  {
   "number": 489,
   "title": "Robot Room Cleaner",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/robot-room-cleaner/",
   "page": "problems/leetcode_0489_robot_room_cleaner/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: robot koji pipa sobu polje po polje sreće se samo u upravljanju pravim robotom, a tamo su glavni šum senzora i položaj koji nije tačan; pretraga poznate mreže je već na karticama najmanje-koraka i povezane-oblasti",
   "summary": "Robot bez mape i bez znanja o svom položaju treba da očisti sva polja sobe.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Recursion"
   ],
   "techniques": [
    "Backtracking",
    "Breadth-first search",
    "Depth-first search",
    "Recursion",
    "Simulation"
   ],
   "structures": [
    "Graph",
    "HashMap",
    "HashSet",
    "Stack",
    "Vec"
   ],
   "rust": [
    "const",
    "enumerate",
    "extend",
    "impl and methods",
    "let else",
    "match",
    "push and pop",
    "while let"
   ],
   "best": "Najkraći put do nepoznatog",
   "chosen": [
    "Breadth-first search",
    "Depth-first search"
   ],
   "time": "O(m² · n²)",
   "space": "O(m · n)",
   "solutions": [
    "Povratak u isto polje i smer",
    "Pamti smer, okreći najkraće",
    "Najkraći put do nepoznatog"
   ],
   "lang": "rust"
  },
  {
   "number": 490,
   "title": "The Maze",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/the-maze/",
   "page": "problems/leetcode_0490_the_maze/index.html",
   "date": "2026-12-30",
   "card": "povezane-oblasti",
   "summary": "Može li kuglica, koja staje tek pred zidom, da se zaustavi na zadatom polju lavirinta.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Matrix"
   ],
   "techniques": [
    "Bitmask",
    "Breadth-first search",
    "Depth-first search",
    "Dynamic programming",
    "Forward and backward passes",
    "Pruning",
    "Simulation"
   ],
   "structures": [
    "Bitmask",
    "Graph",
    "Matrix",
    "Stack",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "const",
    "enumerate",
    "impl and methods",
    "push and pop",
    "rev",
    "while let",
    "wrapping_add"
   ],
   "best": "Prekini već viđeno kotrljanje",
   "chosen": [
    "Bitmask",
    "Depth-first search",
    "Pruning"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Mesta zaustavljanja, u dubinu",
    "Mesta zaustavljanja, u širinu",
    "Mesta zaustavljanja unapred",
    "Prekini već viđeno kotrljanje"
   ],
   "lang": "rust"
  },
  {
   "number": 491,
   "title": "Non-decreasing Subsequences",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/non-decreasing-subsequences/",
   "page": "problems/leetcode_0491_non_decreasing_subsequences/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: spisak svih neopadajućih podnizova raste eksponencijalno i u programima se ne traži; traži se jedan najduži (zadatak 300) ili samo njihov broj",
   "summary": "Svi različiti podnizovi od bar dva broja koji nigde ne opadaju.",
   "topics": [
    "Array",
    "Recursion",
    "Subsequence and subarray"
   ],
   "techniques": [
    "Backtracking",
    "Bitmask",
    "Brute force",
    "Recursion",
    "Skipping duplicates"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "Bit shifts",
    "clone",
    "enumerate",
    "let else",
    "push and pop",
    "Slice",
    "split_first and split_last",
    "trailing_zeros and count_ones"
   ],
   "best": "Skup probanih na svakom mestu",
   "chosen": [
    "Backtracking",
    "Bitmask",
    "Skipping duplicates"
   ],
   "time": "O(n · K)",
   "space": "O(n)",
   "solutions": [
    "Svi izbori i skup",
    "Skup probanih na svakom mestu",
    "Uzmi ili preskoči"
   ],
   "lang": "rust"
  },
  {
   "number": 492,
   "title": "Construct the Rectangle",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/construct-the-rectangle/",
   "page": "problems/leetcode_0492_construct_the_rectangle/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: raspored u redove i kolone skoro uvek sme da ima prazna mesta, pa je dovoljno zaokružiti koren naviše; tačno popunjen pravougaonik se retko traži, a tada je dovoljna jedna petlja od korena naniže",
   "summary": "Cele strane pravougaonika zadate površine, sa najmanjom razlikom.",
   "topics": [
    "Math"
   ],
   "techniques": [
    "Brute force",
    "Pruning",
    "Trial division"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "f64",
    "fold",
    "with_capacity"
   ],
   "best": "Širina od prostih činilaca",
   "chosen": [
    "Pruning",
    "Trial division"
   ],
   "time": "O(√n)",
   "space": "O(d)",
   "solutions": [
    "Sve širine",
    "Od korena naniže",
    "Širina od prostih činilaca"
   ],
   "lang": "rust"
  },
  {
   "number": 493,
   "title": "Reverse Pairs",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/reverse-pairs/",
   "page": "problems/leetcode_0493_reverse_pairs/index.html",
   "date": "2026-12-30",
   "card": "neslaganje-redosleda",
   "summary": "Prebroj parove u kojima je raniji broj veći od dvostrukog kasnijeg.",
   "topics": [
    "Array",
    "Inversions",
    "Sorting"
   ],
   "techniques": [
    "Binary search",
    "Brute force",
    "Coordinate compression",
    "Fenwick tree",
    "Merge sort",
    "Two pointers"
   ],
   "structures": [
    "Fenwick tree",
    "Vec"
   ],
   "rust": [
    "chunks",
    "dedup",
    "i64::from",
    "partition_point",
    "split_at",
    "Vec::insert",
    "wrapping_neg",
    "zip"
   ],
   "best": "Sortiranje spajanjem",
   "chosen": [
    "Merge sort",
    "Two pointers"
   ],
   "time": "O(n log n)",
   "space": "O(n)",
   "solutions": [
    "Gruba sila",
    "Uređen spisak",
    "Fenvikovo stablo",
    "Sortiranje spajanjem"
   ],
   "lang": "rust"
  },
  {
   "number": 494,
   "title": "Target Sum",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/target-sum/",
   "page": "problems/leetcode_0494_target_sum/index.html",
   "date": "2026-12-30",
   "card": "izbor-do-zbira",
   "summary": "Na koliko načina se ispred brojeva mogu staviti plus i minus da ukupno bude target.",
   "topics": [
    "Array",
    "Dynamic programming",
    "Subsets"
   ],
   "techniques": [
    "Brute force",
    "Dynamic programming",
    "Knapsack",
    "Memoization",
    "Parity",
    "Recursion",
    "Rolling array"
   ],
   "structures": [
    "HashMap",
    "Vec"
   ],
   "rust": [
    "copy_from_slice",
    "entry",
    "let else",
    "split_first and split_last",
    "with_capacity",
    "zip"
   ],
   "best": "Broj podskupova sa zadatim zbirom",
   "chosen": [
    "Dynamic programming",
    "Knapsack",
    "Parity",
    "Rolling array"
   ],
   "time": "O(n · K)",
   "space": "O(K)",
   "solutions": [
    "Proba svih znakova",
    "Mapa zbirova",
    "Broj podskupova sa zadatim zbirom"
   ],
   "lang": "rust"
  },
  {
   "number": 495,
   "title": "Teemo Attacking",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/teemo-attacking/",
   "page": "problems/leetcode_0495_teemo_attacking/index.html",
   "date": "2026-12-30",
   "card": "spajanje-opsega",
   "summary": "Koliko je sekundi ukupno otrovano, kad svaki napad traje isto, a preklopljene sekunde se broje jednom.",
   "topics": [
    "Array",
    "Intervals",
    "Simulation"
   ],
   "techniques": [
    "Brute force",
    "Greedy",
    "Hash table"
   ],
   "structures": [
    "HashSet",
    "Vec"
   ],
   "rust": [
    "extend",
    "last_mut",
    "match guards",
    "sum and product",
    "windows"
   ],
   "best": "Manje od razmaka i trajanja",
   "chosen": [
    "Greedy"
   ],
   "time": "O(n)",
   "space": "O(1)",
   "solutions": [
    "Obeležavanje sekundi",
    "Spajanje opsega",
    "Manje od razmaka i trajanja"
   ],
   "lang": "rust"
  },
  {
   "number": 496,
   "title": "Next Greater Element I",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/next-greater-element-i/",
   "page": "problems/leetcode_0496_next_greater_element_1/index.html",
   "date": "2026-12-30",
   "card": "najblizi-dogadjaj",
   "summary": "Za izabrane brojeve nađi prvi veći koji u drugom nizu stoji desno od njih.",
   "topics": [
    "Array",
    "Hash table",
    "Stack"
   ],
   "techniques": [
    "Brute force",
    "Direct addressing",
    "Hash table",
    "Monotonic stack"
   ],
   "structures": [
    "HashMap",
    "Stack",
    "Vec"
   ],
   "rust": [
    "fold",
    "match",
    "push and pop",
    "Slice",
    "while let",
    "with_capacity",
    "zip"
   ],
   "best": "Monotoni stek i tabela",
   "chosen": [
    "Direct addressing",
    "Monotonic stack"
   ],
   "time": "O(n + R)",
   "space": "O(n + R)",
   "solutions": [
    "Pravo iz teksta",
    "Mapa mesta, pa udesno",
    "Monotoni stek i mapa",
    "Monotoni stek i tabela"
   ],
   "lang": "rust"
  },
  {
   "number": 497,
   "title": "Random Point in Non-overlapping Rectangles",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/random-point-in-non-overlapping-rectangles/",
   "page": "problems/leetcode_0497_random_point_in_non_overlapping_rectangles/index.html",
   "date": "2026-12-30",
   "card": "izbor-po-tezini",
   "summary": "Klasa koja iz zadatih pravougaonika vraća slučajnu tačku sa celim koordinatama, svaku sa istom šansom.",
   "topics": [
    "Array",
    "Math",
    "Random numbers"
   ],
   "techniques": [
    "Alias method",
    "Binary search",
    "Inverse transform sampling",
    "Prefix sums",
    "Reservoir sampling"
   ],
   "structures": [
    "Vec"
   ],
   "rust": [
    "extend",
    "impl and methods",
    "let else",
    "partition",
    "partition_point",
    "while let",
    "wrapping_add",
    "wrapping_neg"
   ],
   "best": "Alias method",
   "chosen": [
    "Alias method"
   ],
   "time": "O(1)",
   "space": "O(n)",
   "solutions": [
    "Spisak svih tačaka",
    "Rezervoar sa težinama",
    "Prefiksni zbirovi i binarna pretraga",
    "Alias method"
   ],
   "lang": "rust"
  },
  {
   "number": 498,
   "title": "Diagonal Traverse",
   "difficulty": "Srednje",
   "url": "https://leetcode.com/problems/diagonal-traverse/",
   "page": "problems/leetcode_0498_diagonal_traverse/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: čitanje tabele po dijagonalama se u programima retko piše; cik-cak redosled iz slikovnih formata je gotova tabela od 64 mesta u biblioteci",
   "summary": "Pročitaj tabelu po dijagonalama, naizmenično naviše i naniže.",
   "topics": [
    "Array",
    "Matrix"
   ],
   "techniques": [
    "Diagonal traversal",
    "Direct addressing",
    "Simulation"
   ],
   "structures": [
    "Matrix",
    "Vec"
   ],
   "rust": [
    "enumerate",
    "extend",
    "into_iter",
    "rev",
    "Slice",
    "swap and reverse",
    "with_capacity"
   ],
   "best": "Granice dijagonale",
   "chosen": [
    "Diagonal traversal"
   ],
   "time": "O(m · n)",
   "space": "O(1)",
   "solutions": [
    "Grupe po zbiru",
    "Hod po tabeli",
    "Granice dijagonale"
   ],
   "lang": "rust"
  },
  {
   "number": 499,
   "title": "The Maze III",
   "difficulty": "Teško",
   "url": "https://leetcode.com/problems/the-maze-iii/",
   "page": "problems/leetcode_0499_the_maze_3/index.html",
   "date": "2026-12-30",
   "card": "najjeftiniji-put",
   "summary": "Najkraći put kuglice do rupe u lavirintu, a među jednakima onaj čiji je zapis guranja prvi po abecedi.",
   "topics": [
    "Graph",
    "Grid traversal",
    "Lexicographic order",
    "Matrix"
   ],
   "techniques": [
    "Bitmask",
    "Breadth-first search",
    "Depth-first search",
    "Dijkstra's algorithm",
    "Greedy",
    "Lexicographic order",
    "Memoization",
    "Simulation"
   ],
   "structures": [
    "BinaryHeap",
    "Bitmask",
    "Graph",
    "Matrix",
    "Queue",
    "Stack",
    "String",
    "VecDeque"
   ],
   "rust": [
    "BinaryHeap",
    "Bit shifts",
    "clone",
    "enumerate",
    "is_some_and and is_none_or",
    "let else",
    "match",
    "Reverse",
    "while let",
    "with_capacity",
    "wrapping_add"
   ],
   "best": "U širinu, polje po polje",
   "chosen": [
    "Bitmask",
    "Breadth-first search",
    "Simulation"
   ],
   "time": "O(m · n)",
   "space": "O(m · n)",
   "solutions": [
    "Najbolji par po mestu, u dubinu",
    "Dijkstra, zapis u ključu",
    "Dijkstra od rupe, jedno slovo po polju",
    "U širinu, polje po polje"
   ],
   "lang": "rust"
  },
  {
   "number": 500,
   "title": "Keyboard Row",
   "difficulty": "Lako",
   "url": "https://leetcode.com/problems/keyboard-row/",
   "page": "problems/leetcode_0500_keyboard_row/index.html",
   "date": "2026-12-30",
   "card": "samo vežba: red tastature se u programima ne proverava; opšti deo, da li je jedan mali skup sadržan u drugom, već pokriva kartica skup-osobina",
   "summary": "Izdvoj reči čija su sva slova u istom redu američke tastature.",
   "topics": [
    "Array",
    "Hash table",
    "Strings"
   ],
   "techniques": [
    "Bitmask",
    "Direct addressing",
    "Hash table"
   ],
   "structures": [
    "Array",
    "Bitmask",
    "HashSet",
    "String"
   ],
   "rust": [
    "any and all",
    "as_bytes",
    "Bit shifts",
    "const",
    "retain",
    "to_ascii_lowercase and eq_ignore_ascii_case"
   ],
   "best": "Bitmaske redova",
   "chosen": [
    "Bitmask"
   ],
   "time": "O(L)",
   "space": "O(1)",
   "solutions": [
    "Skup slova za svaki red",
    "Tabela slovo → red",
    "Bitmaske redova"
   ],
   "lang": "rust"
  }
 ],
 "concepts": [
  {
   "title": "2D prefix sums",
   "serbian": "Prefiksni zbirovi u tabeli",
   "slug": "prefiksni-zbirovi-u-tabeli",
   "summary": "Zbir svega gore i levo od svakog mesta u tabeli. Zbir bilo kog pravougaonika je tada račun sa četiri broja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Difference array",
    "Dynamic programming",
    "Grid traversal",
    "Inclusion-exclusion",
    "Matrix",
    "Prefix sums"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     304,
     308,
     363,
     427
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "abs_diff",
   "slug": "abs-diff",
   "summary": "Rastojanje dva cela broja, bez opasnosti da oduzimanje izađe iz opsega.",
   "groups": [
    "rust"
   ],
   "related": [
    "i64::from",
    "Math",
    "Ordering",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     16,
     51,
     52,
     110,
     128,
     164,
     220,
     228,
     243,
     245,
     378,
     462
    ]
   }
  },
  {
   "title": "Adjacent rows",
   "serbian": "Susedni redovi",
   "slug": "susedni-redovi",
   "summary": "Poređenje reda sa prethodnim ili sledećim, gde „sledeći“ postoji tek kad se zada redosled.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "Grouping consecutive runs",
    "NULL in SQL",
    "Ranking",
    "Self join",
    "Sliding window",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     180,
     197
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Algorithm X",
   "serbian": "Algoritam X",
   "slug": "algoritam-x",
   "summary": "Postupak za tačno pokrivanje: izaberi redove tabele tako da svaka kolona dobije tačno jednu jedinicu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Constraint propagation",
    "Matrix",
    "Minimum remaining values",
    "N-Queens"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     37
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Alias method",
   "serbian": "Izbor po težini u stalnom vremenu",
   "slug": "alias-metod",
   "summary": "Težine se jednom prerasporede u stupce iste visine, sa najviše dva vlasnika po stupcu. Posle toga je svaki izbor po težini jedan slučajan indeks i jedno poređenje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Fenwick tree",
    "Inverse transform sampling",
    "partition",
    "Prefix sums",
    "Random numbers",
    "Reservoir sampling",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     497
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "any and all",
   "slug": "any-i-all",
   "summary": "Da li bar jedan element ispunjava uslov, i da li ga ispunjavaju svi. Obe metode staju čim se odgovor zna.",
   "groups": [
    "rust"
   ],
   "related": [
    "Brute force",
    "enumerate",
    "fold",
    "is_some_and and is_none_or",
    "partition_point",
    "position",
    "Recursion",
    "rposition",
    "take_while",
    "windows",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     14,
     30,
     36,
     37,
     44,
     49,
     51,
     52,
     55,
     65,
     73,
     74,
     79,
     87,
     93,
     98,
     131,
     139,
     204,
     211,
     212,
     217,
     219,
     220,
     221,
     223,
     234,
     240,
     249,
     252,
     255,
     277,
     288,
     291,
     292,
     294,
     302,
     318,
     330,
     334,
     335,
     336,
     348,
     356,
     359,
     387,
     391,
     393,
     395,
     408,
     411,
     418,
     420,
     421,
     422,
     423,
     425,
     427,
     444,
     456,
     457,
     459,
     466,
     468,
     472,
     475,
     484,
     500
    ]
   }
  },
  {
   "title": "Appending to a list tail",
   "serbian": "Dodavanje na kraj liste",
   "slug": "dodavanje-na-kraj-liste",
   "summary": "Gradnja povezane liste od početka ka kraju, sa referencom na prazno mesto za sledeći čvor.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dummy head node",
    "Linked list",
    "Merging sorted arrays",
    "&mut Option",
    "Option<Box<T>>",
    "Option::insert",
    "Stable partition"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     2,
     21,
     23,
     25,
     82,
     86,
     114,
     117,
     148,
     203,
     328,
     426,
     430
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Arithmetic series",
   "serbian": "Gausov zbir",
   "slug": "gausov-zbir",
   "summary": "Zbir uzastopnih brojeva se dobija formulom n · (n + 1) / 2, bez petlje, jer krajevi u paru uvek daju isto.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "checked_mul",
    "Geometric series",
    "Math",
    "Prefix sums",
    "Quadratic equation",
    "sum and product",
    "wrapping_add",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     268,
     367,
     413,
     441,
     464
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Array",
   "serbian": "Niz",
   "slug": "niz",
   "summary": "Elementi poređani jedan do drugog u memoriji, sa pristupom po indeksu u jednom koraku.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Brute force",
    "Hash table",
    "Read and write pointers",
    "Slice",
    "Two pointers",
    "Vec"
   ],
   "problems": {
    "topics": [
     1,
     4,
     11,
     15,
     16,
     18,
     26,
     27,
     31,
     33,
     34,
     35,
     36,
     39,
     40,
     41,
     42,
     45,
     46,
     47,
     48,
     53,
     54,
     55,
     56,
     57,
     59,
     63,
     64,
     66,
     73,
     74,
     75,
     78,
     80,
     81,
     84,
     85,
     88,
     90,
     108,
     118,
     119,
     120,
     121,
     122,
     123,
     128,
     134,
     135,
     136,
     137,
     152,
     153,
     154,
     162,
     163,
     164,
     167,
     169,
     170,
     179,
     186,
     188,
     189,
     198,
     204,
     209,
     213,
     215,
     217,
     218,
     219,
     220,
     228,
     229,
     238,
     239,
     243,
     244,
     245,
     251,
     252,
     253,
     255,
     256,
     259,
     260,
     265,
     268,
     274,
     275,
     280,
     281,
     283,
     284,
     287,
     288,
     300,
     302,
     303,
     307,
     308,
     309,
     311,
     312,
     313,
     315,
     318,
     321,
     322,
     324,
     325,
     327,
     330,
     334,
     335,
     338,
     344,
     347,
     348,
     349,
     350,
     353,
     356,
     360,
     363,
     368,
     370,
     373,
     376,
     377,
     379,
     380,
     381,
     384,
     391,
     393,
     396,
     398,
     403,
     406,
     410,
     413,
     414,
     416,
     419,
     421,
     422,
     425,
     427,
     435,
     436,
     442,
     444,
     446,
     447,
     448,
     452,
     453,
     454,
     455,
     456,
     457,
     462,
     463,
     469,
     473,
     474,
     475,
     477,
     480,
     484,
     485,
     486,
     487,
     491,
     493,
     494,
     495,
     496,
     497,
     498,
     500
    ],
    "techniques": [],
    "structures": [
     3,
     12,
     13,
     36,
     37,
     43,
     50,
     65,
     67,
     69,
     72,
     76,
     82,
     87,
     108,
     157,
     158,
     159,
     190,
     191,
     194,
     202,
     205,
     223,
     233,
     242,
     248,
     258,
     266,
     273,
     278,
     288,
     290,
     291,
     292,
     299,
     306,
     326,
     335,
     340,
     349,
     350,
     351,
     358,
     370,
     372,
     374,
     383,
     384,
     387,
     389,
     392,
     393,
     395,
     400,
     405,
     409,
     423,
     424,
     438,
     441,
     451,
     466,
     467,
     479,
     486,
     500
    ],
    "rust": []
   }
  },
  {
   "title": "as_bytes",
   "slug": "as-bytes",
   "summary": "Tekst gledan kao niz bajtova: pristup po indeksu u jednom koraku, bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "char::from",
    "String",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     3,
     5,
     6,
     8,
     9,
     10,
     13,
     14,
     20,
     28,
     30,
     32,
     38,
     43,
     44,
     49,
     58,
     65,
     67,
     72,
     76,
     87,
     91,
     97,
     115,
     125,
     132,
     151,
     159,
     161,
     165,
     205,
     214,
     227,
     246,
     249,
     293,
     316,
     331,
     340,
     385,
     387,
     392,
     395,
     402,
     408,
     415,
     418,
     422,
     424,
     425,
     433,
     434,
     438,
     439,
     449,
     459,
     466,
     467,
     468,
     484,
     500
    ]
   }
  },
  {
   "title": "as_deref_mut",
   "slug": "as-deref-mut",
   "summary": "Iz Option<Box<T>> pravi Option<&mut T>, pa se kroz listu ide preko reference bez preuzimanja vlasništva.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "&mut Option",
    "Node skipping",
    "Option<Box<T>>",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     206,
     237,
     369,
     445
    ]
   }
  },
  {
   "title": "as_mut and as_ref",
   "slug": "as-mut-i-as-ref",
   "summary": "Od reference na Option prave Option sa referencom, pa se do sadržaja dolazi bez iznošenja.",
   "groups": [
    "rust"
   ],
   "related": [
    "if let",
    "&mut Option",
    "Option<Box<T>>",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     19,
     21,
     49,
     61,
     82,
     83,
     92,
     101,
     104,
     109,
     111,
     112,
     117,
     129,
     143,
     147,
     203,
     230,
     369,
     382,
     450
    ]
   }
  },
  {
   "title": "Auxiliary array",
   "serbian": "Pomoćni niz",
   "slug": "pomocni-niz",
   "summary": "Rezultat ili deo ulaza se prepiše u drugi niz, da se ništa ne pregazi i da svaki element može da se nađe po mestu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "copy_from_slice",
    "Cyclic sort",
    "In-place modification",
    "Read and write pointers",
    "Reversing a linked list",
    "Vec",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     186,
     189,
     203,
     206,
     234,
     251,
     281,
     283,
     284,
     341,
     344,
     345,
     382,
     443,
     482
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "awk",
   "slug": "awk",
   "summary": "Mali jezik čiji se program izvrši jednom za svaki red. Red je već isečen na polja, a nizovi su mape.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Counting",
    "HashMap",
    "Pipeline",
    "Regular expressions",
    "Shell scripting",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     192,
     193,
     194
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Backtracking",
   "serbian": "Vraćanje unazad",
   "slug": "vracanje-unazad",
   "summary": "Izaberi, reši ostatak, povuci izbor. Tako se nabroje sve mogućnosti uz samo jednu radnu kopiju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Catalan numbers",
    "Combinations",
    "Constraint propagation",
    "Depth-first search",
    "Heap's algorithm",
    "Meet in the middle",
    "Memoization",
    "Minimum remaining values",
    "N-Queens",
    "Permutations",
    "Pruning",
    "push and pop",
    "Recursion",
    "Subsets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     17,
     22,
     31,
     37,
     39,
     40,
     46,
     47,
     51,
     52,
     77,
     78,
     79,
     90,
     93,
     113,
     126,
     131,
     140,
     179,
     212,
     216,
     241,
     247,
     248,
     254,
     257,
     267,
     282,
     291,
     293,
     294,
     301,
     306,
     312,
     316,
     320,
     321,
     322,
     332,
     351,
     357,
     368,
     377,
     401,
     411,
     416,
     423,
     425,
     437,
     446,
     464,
     465,
     473,
     474,
     489,
     491
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Backward DP",
   "serbian": "DP unazad",
   "slug": "dp-unazad",
   "summary": "Tabela se puni od cilja ka početku. Svako stanje pamti koliko vredi, ili koliko traži, ostatak puta, pa prošlost ne mora da se pamti.",
   "groups": [
    "techniques"
   ],
   "related": [
    "DP over prefixes",
    "Dynamic programming",
    "Grid traversal",
    "i32::MIN and i32::MAX",
    "Memoization",
    "Pareto front",
    "rev",
    "Rolling array",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     174,
     198,
     392,
     466
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Balanced tree",
   "serbian": "Uravnoteženo stablo",
   "slug": "uravnotezeno-stablo",
   "summary": "Stablo u kom se visine levog i desnog podstabla ni kod jednog čvora ne razlikuju za više od jedan, pa mu je visina O(log n).",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "BinaryHeap",
    "Binary search",
    "Binary search tree",
    "Binary tree",
    "Divide and conquer",
    "Recursion",
    "Tree rotation"
   ],
   "problems": {
    "topics": [
     110
    ],
    "techniques": [],
    "structures": [
     108,
     109,
     146,
     155,
     208,
     432
    ],
    "rust": []
   }
  },
  {
   "title": "Bezout's identity",
   "serbian": "Bezuova jednakost",
   "slug": "bezuova-jednakost",
   "summary": "Najveći zajednički delilac dva broja uvek može da se napiše kao zbir njihovih umnožaka, a tako se dobijaju tačno umnošci tog delioca.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cycle and stride",
    "div_euclid",
    "Greatest common divisor",
    "Math",
    "Modular arithmetic"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     365
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bidirectional BFS",
   "serbian": "Dvosmerna pretraga u širinu",
   "slug": "dvosmerna-pretraga-u-sirinu",
   "summary": "Pretraga kreće i od početka i od cilja, i staje kad se dva talasa dodirnu. Svaki ide samo do pola puta.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Dijkstra's algorithm",
    "Graph",
    "HashSet",
    "Meet in the middle",
    "mem::swap",
    "Pattern buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     126,
     127,
     433
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bijection",
   "serbian": "Bijekcija (veza jedan na jedan)",
   "slug": "bijekcija",
   "summary": "Svaki član jednog skupa ima tačno jedan par u drugom, i obrnuto. Jedna mapa proverava samo pola toga.",
   "groups": [
    "topics"
   ],
   "related": [
    "Bijective numeration",
    "Canonical form",
    "Direct addressing",
    "entry",
    "HashMap",
    "Hash table",
    "Permutations"
   ],
   "problems": {
    "topics": [
     205,
     290,
     291
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bijective numeration",
   "serbian": "Bijektivni brojni sistem",
   "slug": "bijektivni-brojni-sistem",
   "summary": "Pozicioni zapis bez cifre nula: cifre su od 1 do k. Tako se pišu nazivi kolona u tabelama (A, Z, AA) i oznake a, b, ..., z, aa.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binary representation",
    "Digit by digit",
    "Factorial number system",
    "Math"
   ],
   "problems": {
    "topics": [
     168,
     171
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "BinaryHeap",
   "slug": "binaryheap",
   "summary": "Prioritetni red iz standardne biblioteke: najveći element je uvek na vrhu, a ostali su samo delimično uređeni.",
   "groups": [
    "structures",
    "rust"
   ],
   "related": [
    "Dijkstra's algorithm",
    "Merging sorted arrays",
    "Ordering",
    "Quickselect",
    "Reverse",
    "Sorting",
    "Two heaps",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     23,
     64,
     215,
     218,
     239,
     253,
     264,
     295,
     347,
     355,
     358,
     373,
     378,
     407,
     420,
     480,
     499
    ],
    "rust": [
     215,
     218,
     239,
     253,
     264,
     295,
     347,
     355,
     358,
     373,
     378,
     407,
     420,
     480,
     499
    ]
   }
  },
  {
   "title": "Binary lifting",
   "serbian": "Skokovi po stepenima dvojke",
   "slug": "binarno-podizanje",
   "summary": "Kad svako stanje vodi u tačno jedno sledeće, iz tabele za jedan korak se napravi tabela za dva, pa za četiri, osam... Bilo koji broj koraka se sastavi od nekoliko takvih skokova.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Cycle and stride",
    "Doubling",
    "Fast exponentiation",
    "Matrix exponentiation",
    "Memoization"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     466
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Binary representation",
   "serbian": "Binarni zapis",
   "slug": "binarni-zapis",
   "summary": "Zapis broja sa samo dve cifre, u kome svako mesto vredi dvaput više od prethodnog. Tako su brojevi zapisani u računaru.",
   "groups": [
    "topics",
    "techniques",
    "structures"
   ],
   "related": [
    "Bit manipulation",
    "Bit shifts",
    "Carry propagation",
    "Digit by digit",
    "Doubling",
    "Fast exponentiation",
    "Gray code",
    "Math"
   ],
   "problems": {
    "topics": [
     67,
     89,
     190,
     191,
     201,
     231,
     338,
     342,
     371,
     397,
     401,
     405,
     421,
     461,
     476
    ],
    "techniques": [
     148,
     390,
     397
    ],
    "structures": [
     222,
     231,
     263,
     342,
     371,
     461,
     476,
     477
    ],
    "rust": []
   }
  },
  {
   "title": "Binary search",
   "serbian": "Binarna pretraga",
   "slug": "binarna-pretraga",
   "summary": "Svako poređenje odbaci polovinu preostalih mogućnosti, pa je koraka samo log n.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Array",
    "binary_search",
    "Binary search on the answer",
    "Branchless search",
    "Divide and conquer",
    "Doubling",
    "Exponential search",
    "Information-theoretic lower bound",
    "Interpolation search",
    "Newton's method",
    "Ordering",
    "partition_point",
    "Quickselect",
    "Rotated array",
    "Sorting",
    "Staircase search",
    "Two pointers"
   ],
   "problems": {
    "topics": [
     81,
     153,
     154,
     162,
     167,
     275,
     278,
     300,
     352,
     354,
     367,
     374,
     400,
     410,
     436,
     441,
     475,
     483
    ],
    "techniques": [
     4,
     14,
     16,
     26,
     33,
     34,
     35,
     57,
     68,
     69,
     74,
     76,
     80,
     81,
     88,
     138,
     147,
     153,
     154,
     162,
     163,
     167,
     174,
     188,
     209,
     222,
     228,
     229,
     230,
     235,
     240,
     244,
     259,
     264,
     270,
     272,
     274,
     275,
     278,
     282,
     285,
     287,
     295,
     300,
     302,
     315,
     327,
     352,
     354,
     360,
     367,
     374,
     392,
     398,
     400,
     421,
     425,
     435,
     436,
     450,
     475,
     480,
     493,
     497
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "binary_search",
   "slug": "binary-search",
   "summary": "Metoda isečka koja polovljenjem nađe element, ili mesto na kom bi stajao.",
   "groups": [
    "rust"
   ],
   "related": [
    "Binary search",
    "Branchless search",
    "Ordering",
    "partition_point",
    "Rotated array",
    "Slice",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     33,
     34,
     74,
     81,
     163,
     167,
     240
    ]
   }
  },
  {
   "title": "Binary search on the answer",
   "serbian": "Binarna pretraga po odgovoru",
   "slug": "pretraga-po-odgovoru",
   "summary": "Ne polovi se niz, nego raspon mogućih odgovora: za svaku vrednost se proveri da li je dovoljna, a provera se menja samo jednom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "abs_diff",
    "Binary search",
    "Counting",
    "Exponential search",
    "Lagrangian relaxation",
    "partition_point",
    "Quickselect",
    "Staircase search"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     373,
     378,
     400,
     410,
     441,
     475,
     483
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Binary search tree",
   "serbian": "Binarno stablo pretrage",
   "slug": "binarno-stablo-pretrage",
   "summary": "Stablo u kom je levo od svakog čvora sve manje, a desno sve veće od njega.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Balanced tree",
    "Binary search",
    "Binary tree",
    "Morris traversal",
    "Recursion",
    "Sorting",
    "Tree rotation",
    "Tree traversal"
   ],
   "problems": {
    "topics": [
     95,
     96,
     98,
     99,
     108,
     109,
     173,
     230,
     235,
     255,
     270,
     272,
     285,
     333,
     426,
     449,
     450
    ],
    "techniques": [],
    "structures": [
     173,
     230,
     235,
     255,
     270,
     272,
     285,
     333,
     426,
     449,
     450
    ],
    "rust": []
   }
  },
  {
   "title": "Binary tree",
   "serbian": "Binarno stablo",
   "slug": "binarno-stablo",
   "summary": "Čvorovi od kojih svaki ima najviše dva deteta, levo i desno. Prirodan oblik za podatke koji se granaju.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Balanced tree",
    "Binary search tree",
    "Bottom-up tree recursion",
    "Breadth-first search",
    "Depth-first search",
    "Linked list",
    "Morris traversal",
    "N-ary tree",
    "Rc and RefCell",
    "Recursion",
    "Tree traversal",
    "Trie"
   ],
   "problems": {
    "topics": [
     94,
     95,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     124,
     129,
     144,
     145,
     156,
     199,
     222,
     226,
     236,
     250,
     257,
     297,
     298,
     314,
     331,
     333,
     337,
     366,
     404,
     426,
     431,
     437
    ],
    "techniques": [],
    "structures": [
     94,
     95,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     124,
     129,
     144,
     145,
     156,
     199,
     222,
     226,
     236,
     250,
     257,
     297,
     298,
     314,
     331,
     333,
     337,
     366,
     404,
     431,
     437
    ],
    "rust": []
   }
  },
  {
   "title": "Binomial coefficients",
   "serbian": "Binomni koeficijenti",
   "slug": "binomni-koeficijenti",
   "summary": "C(n, k) je broj načina da se od n stvari izabere k; računa se sabiranjem, množenjem ili iz Paskalovog trougla.",
   "groups": [
    "topics"
   ],
   "related": [
    "Catalan numbers",
    "Combinations",
    "Factorial",
    "Grid traversal",
    "Inclusion-exclusion",
    "Math",
    "Subsets"
   ],
   "problems": {
    "topics": [
     62,
     63,
     77,
     96,
     118,
     119,
     458
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bit manipulation",
   "serbian": "Operacije nad bitovima",
   "slug": "operacije-nad-bitovima",
   "summary": "Broj gledan kao niz nula i jedinica, i operacije koje rade sa svim ciframa odjednom.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Bitmask",
    "Bit packing",
    "Bit shifts",
    "Counting bits by position",
    "Digit by digit",
    "Doubling",
    "Fast exponentiation",
    "Gray code",
    "Math",
    "Shift-And",
    "Swapping bit groups",
    "trailing_zeros and count_ones",
    "unsigned_abs",
    "XOR"
   ],
   "problems": {
    "topics": [
     29,
     36,
     37,
     39,
     40,
     50,
     51,
     52,
     60,
     63,
     67,
     69,
     72,
     77,
     78,
     79,
     87,
     89,
     90,
     97,
     136,
     137,
     169,
     187,
     190,
     191,
     201,
     211,
     231,
     260,
     266,
     268,
     287,
     289,
     307,
     318,
     338,
     342,
     351,
     371,
     389,
     393,
     397,
     401,
     405,
     409,
     411,
     421,
     433,
     461,
     464,
     465,
     476,
     477
    ],
    "techniques": [
     485
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bitmask",
   "serbian": "Bitmaska",
   "slug": "bitmaska",
   "summary": "Mali skup zapisan kao jedan broj: element je bit, a unija, presek i komplement su po jedna naredba.",
   "groups": [
    "techniques",
    "structures"
   ],
   "related": [
    "Backtracking",
    "Bit manipulation",
    "Bitmask DP",
    "Bit shifts",
    "Direct addressing",
    "Gosper's hack",
    "HashSet",
    "Interval DP",
    "Myers' bit-parallel algorithm",
    "N-Queens",
    "Shift-And",
    "Subsets",
    "trailing_zeros and count_ones"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     36,
     37,
     51,
     52,
     77,
     78,
     79,
     87,
     90,
     97,
     131,
     211,
     213,
     216,
     266,
     269,
     294,
     301,
     312,
     316,
     318,
     320,
     322,
     342,
     345,
     349,
     351,
     357,
     367,
     379,
     390,
     401,
     403,
     409,
     411,
     416,
     417,
     425,
     464,
     465,
     473,
     490,
     491,
     499,
     500
    ],
    "structures": [
     201,
     211,
     216,
     269,
     289,
     294,
     301,
     312,
     316,
     318,
     345,
     349,
     351,
     352,
     353,
     357,
     367,
     379,
     401,
     411,
     417,
     464,
     465,
     473,
     490,
     499,
     500
    ],
    "rust": []
   }
  },
  {
   "title": "Bitmask DP",
   "serbian": "Dinamičko programiranje nad podskupovima",
   "slug": "dp-nad-podskupovima",
   "summary": "Umesto svih redosleda pamti se samo koji su elementi već upotrebljeni, i po potrebi koji je bio poslednji. Skup je broj, pa je tabela običan niz.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Bitmask",
    "Dynamic programming",
    "Gosper's hack",
    "Memoization",
    "Permutations",
    "Subsets",
    "Symmetry"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     351,
     464,
     465,
     473
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bit packing",
   "serbian": "Pakovanje u bite",
   "slug": "pakovanje-u-bite",
   "summary": "Nekoliko malih vrednosti zapisanih jedna do druge u jednom celom broju, pa se porede, čuvaju i pomeraju odjednom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Block-wise addition",
    "Digit by digit",
    "Direct addressing",
    "Rolling hash",
    "Sliding window"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     187,
     219,
     221,
     282,
     289,
     297,
     313,
     329,
     353,
     356,
     391,
     417,
     427,
     428,
     433,
     449,
     464,
     477,
     480,
     481,
     488
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Bit shifts",
   "serbian": "Pomeranje bitova",
   "slug": "pomeranje-bitova",
   "summary": "Operatori << i >> pomeraju binarni zapis ulevo i udesno, što je isto kao množenje i deljenje stepenom dvojke.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "checked_mul",
    "Doubling",
    "Fast exponentiation",
    "leading_zeros and ilog2",
    "Shift-And",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     29,
     36,
     37,
     39,
     40,
     44,
     50,
     51,
     52,
     60,
     67,
     69,
     70,
     72,
     77,
     78,
     79,
     87,
     89,
     90,
     97,
     127,
     137,
     169,
     187,
     190,
     191,
     201,
     211,
     216,
     221,
     222,
     231,
     263,
     266,
     269,
     276,
     282,
     287,
     289,
     294,
     301,
     313,
     318,
     320,
     345,
     349,
     351,
     352,
     353,
     356,
     357,
     367,
     371,
     379,
     393,
     397,
     401,
     403,
     405,
     407,
     409,
     411,
     415,
     417,
     421,
     425,
     427,
     433,
     447,
     461,
     464,
     465,
     473,
     476,
     477,
     481,
     483,
     488,
     490,
     491,
     499,
     500
    ]
   }
  },
  {
   "title": "Block-wise addition",
   "serbian": "Sabiranje po blokovima",
   "slug": "sabiranje-po-blokovima",
   "summary": "Više cifara se obradi jednom operacijom, tako što ceo blok stane u jedan mašinski broj.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Bit manipulation",
    "Carry propagation",
    "chunks",
    "from_be_bytes and to_be_bytes",
    "Long multiplication",
    "Myers' bit-parallel algorithm",
    "overflowing_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     67,
     415
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "borrow and borrow_mut",
   "slug": "borrow-i-borrow-mut",
   "summary": "Pozajmljuju sadržaj RefCell-a za čitanje ili za izmenu. Pravilo se proverava dok program radi.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "Lifetimes",
    "mem::replace",
    "mem::swap",
    "Rc and RefCell",
    "Slice"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     94,
     95,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     124,
     129,
     133,
     138,
     141,
     142,
     144,
     145,
     156,
     160,
     173,
     199,
     222,
     226,
     230,
     235,
     236,
     250,
     257,
     270,
     272,
     285,
     297,
     298,
     314,
     333,
     337,
     366,
     404,
     426,
     428,
     429,
     430,
     431,
     437,
     449,
     450
    ]
   }
  },
  {
   "title": "Bottom-up tree recursion",
   "serbian": "Od dece ka roditelju",
   "slug": "od-dece-ka-roditelju",
   "summary": "Dete izračuna svoj podatak i vrati ga roditelju, pa se svaki čvor obradi jednom umesto više puta.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary tree",
    "Depth-first search",
    "Divide and conquer",
    "DP on trees",
    "Dynamic programming",
    "Memoization",
    "? operator",
    "Recursion",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     104,
     110,
     111,
     112,
     124,
     129,
     145,
     199,
     222,
     230,
     235,
     236,
     250,
     298,
     331,
     333,
     337,
     366,
     427,
     428,
     431
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Boyer-Moore voting",
   "serbian": "Bojer-Murovo glasanje",
   "slug": "bojer-murovo-glasanje",
   "summary": "Kandidat i broj glasova; različiti elementi se poništavaju u parovima, pa preživi samo vrednost koja zauzima više od pola.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Brute force",
    "Candidate elimination",
    "Counting",
    "Counting bits by position",
    "Hash table",
    "Quickselect",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     169,
     229
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Branchless search",
   "serbian": "Pretraga bez grananja",
   "slug": "pretraga-bez-grananja",
   "summary": "Binarna pretraga u kojoj ishod poređenja ne bira put kroz kod, nego samo broj koji se sabira.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "binary_search",
    "Fast exponentiation",
    "Interpolation search",
    "partition_point"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     35,
     69,
     97,
     125
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Breadth-first search",
   "serbian": "Pretraga u širinu",
   "slug": "pretraga-u-sirinu",
   "summary": "Obilazi sve što je na jedan korak, pa sve na dva, pa na tri. Prvi dolazak na cilj je zato i najkraći.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Bidirectional BFS",
    "Depth-first search",
    "Dijkstra's algorithm",
    "Dynamic programming",
    "Edit distance",
    "Flood fill",
    "Graph",
    "Greedy",
    "Grid traversal",
    "HashSet",
    "Level-order traversal",
    "Multi-source BFS",
    "Recursion",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     45,
     72,
     93,
     100,
     101,
     102,
     103,
     104,
     107,
     108,
     111,
     116,
     117,
     126,
     127,
     130,
     132,
     133,
     279,
     286,
     301,
     310,
     317,
     322,
     365,
     420,
     429,
     433,
     488,
     489,
     490,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Brute force",
   "serbian": "Gruba sila",
   "slug": "gruba-sila",
   "summary": "Isprobaj sve mogućnosti redom. Sporo, ali očigledno tačno i dobro polazište.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Backtracking",
    "Complement lookup",
    "Greedy",
    "Math",
    "Sorting",
    "str::find"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     1,
     3,
     5,
     11,
     15,
     16,
     18,
     22,
     28,
     29,
     30,
     31,
     32,
     33,
     34,
     35,
     36,
     39,
     40,
     41,
     42,
     45,
     47,
     48,
     49,
     50,
     51,
     53,
     55,
     56,
     60,
     61,
     62,
     63,
     64,
     69,
     70,
     71,
     72,
     73,
     74,
     75,
     76,
     77,
     84,
     85,
     87,
     91,
     93,
     96,
     97,
     98,
     115,
     118,
     120,
     121,
     122,
     123,
     124,
     134,
     135,
     136,
     139,
     142,
     149,
     150,
     152,
     155,
     159,
     160,
     161,
     163,
     164,
     167,
     168,
     169,
     170,
     172,
     179,
     186,
     187,
     192,
     198,
     201,
     204,
     205,
     209,
     211,
     213,
     214,
     216,
     217,
     218,
     219,
     220,
     221,
     224,
     233,
     238,
     239,
     240,
     242,
     243,
     244,
     245,
     247,
     248,
     249,
     250,
     252,
     253,
     254,
     256,
     259,
     263,
     264,
     267,
     269,
     274,
     276,
     277,
     278,
     282,
     283,
     286,
     287,
     288,
     291,
     293,
     296,
     298,
     299,
     300,
     302,
     303,
     304,
     305,
     307,
     308,
     309,
     310,
     311,
     313,
     315,
     316,
     317,
     318,
     321,
     323,
     325,
     327,
     329,
     330,
     333,
     334,
     335,
     336,
     337,
     338,
     340,
     346,
     348,
     349,
     350,
     356,
     357,
     361,
     363,
     368,
     370,
     372,
     373,
     374,
     380,
     381,
     383,
     387,
     388,
     391,
     395,
     396,
     397,
     400,
     401,
     403,
     406,
     411,
     413,
     417,
     421,
     424,
     427,
     436,
     437,
     438,
     444,
     446,
     447,
     454,
     456,
     457,
     459,
     462,
     467,
     469,
     471,
     475,
     477,
     479,
     480,
     483,
     484,
     485,
     487,
     491,
     492,
     493,
     494,
     495,
     496
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "BTreeMap",
   "serbian": "Uređena mapa",
   "slug": "btreemap",
   "summary": "Mapa iz standardne biblioteke koja ključeve drži uređene; upis i pretraga su O(log n), a prolaz ide od najmanjeg ka najvećem ključu.",
   "groups": [
    "structures"
   ],
   "related": [
    "Balanced tree",
    "Binary search tree",
    "BTreeSet",
    "Coordinate compression",
    "entry",
    "HashMap",
    "into_values",
    "or_default",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     314,
     352,
     391,
     455
    ],
    "rust": []
   }
  },
  {
   "title": "BTreeSet",
   "slug": "btreeset",
   "summary": "Skup iz standardne biblioteke koji drži vrednosti uređeno; upit po opsegu i najbliži sused traju O(log n), a ne O(n).",
   "groups": [
    "structures"
   ],
   "related": [
    "Balanced tree",
    "Binary search",
    "Binary search tree",
    "BTreeMap",
    "HashSet",
    "Sliding window",
    "Sorting",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     208,
     218,
     220,
     252,
     352,
     363,
     414,
     432,
     456,
     460,
     480
    ],
    "rust": []
   }
  },
  {
   "title": "Candidate elimination",
   "serbian": "Eliminacija kandidata",
   "slug": "eliminacija-kandidata",
   "summary": "Umesto dokazivanja da je neko odgovor, svaki podatak zauvek isključi nekoga ko to ne može da bude; poslednji preostali se na kraju proveri.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Boyer-Moore voting",
    "Brute force",
    "Graph",
    "Greedy",
    "impl Fn",
    "Pruning",
    "Staircase search",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     277
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Canonical form",
   "serbian": "Kanonski oblik",
   "slug": "kanonski-oblik",
   "summary": "Od svih jednakovrednih zapisa izaberi jedan stalan, pa se poređenje svodi na običnu jednakost.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bijection",
    "Counting",
    "entry",
    "Grouping consecutive runs",
    "HashMap",
    "Hash table",
    "Serialization",
    "Skipping duplicates",
    "Sorting",
    "Sprague-Grundy theorem"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     49,
     100,
     127,
     149,
     193,
     205,
     242,
     249,
     294,
     389,
     420
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Carry propagation",
   "serbian": "Prenos cifre",
   "slug": "prenos-cifre",
   "summary": "Računanje sa proizvoljno velikim brojevima, cifra po cifru, kao na papiru.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Block-wise addition",
    "Doubling",
    "In-place modification",
    "Linked list",
    "Long multiplication",
    "Math",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     2,
     43,
     66,
     67,
     172,
     306,
     338,
     369,
     371,
     415,
     445
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Catalan numbers",
   "serbian": "Katalanovi brojevi",
   "slug": "katalanovi-brojevi",
   "summary": "Niz 1, 1, 2, 5, 14, 42… broji ispravne rasporede zagrada, binarna stabla i mnoge druge strukture koje se dele na dva dela.",
   "groups": [
    "topics"
   ],
   "related": [
    "Backtracking",
    "Dynamic programming",
    "Math",
    "Recursion",
    "Stack"
   ],
   "problems": {
    "topics": [
     22,
     95,
     96,
     241
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Cellular automaton",
   "serbian": "Celularni automat",
   "slug": "celularni-automat",
   "summary": "Mreža polja u kojoj sledeće stanje svakog polja zavisi samo od njega i suseda, a sva polja se menjaju u istom trenutku.",
   "groups": [
    "topics"
   ],
   "related": [
    "Bit packing",
    "Counting bits by position",
    "Finite automaton",
    "HashSet",
    "In-place modification",
    "Matrix",
    "Rolling array",
    "Simulation"
   ],
   "problems": {
    "topics": [
     289
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "chain",
   "slug": "chain",
   "summary": "Nadoveže jedan prolaz na drugi, bez pravljenja novog niza. Zgodan i da se na kraj doda jedan zamišljen element.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "extend",
    "flat_map",
    "join and concat",
    "Monotonic stack",
    "rev",
    "Slice",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     84,
     85,
     134,
     161,
     163,
     213,
     227,
     289,
     324,
     328,
     355,
     388,
     389,
     417,
     467,
     484
    ]
   }
  },
  {
   "title": "char::from",
   "slug": "char-from",
   "summary": "Pretvara bajt u znak. Zajedno sa to_digit i from_digit pokriva put između cifre i njenog zapisa.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "Digit by digit",
    "i64::from",
    "parse",
    "String",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     43,
     60,
     166,
     269,
     271,
     297,
     316,
     320,
     389,
     402,
     405,
     428,
     439,
     443,
     449
    ]
   }
  },
  {
   "title": "checked_add_signed",
   "slug": "checked-add-signed",
   "summary": "Sabira neoznačen broj sa označenim pomerajem i vraća None kad rezultat ne može da postoji, na primer ispod nule.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_mul",
    "get",
    "i64::from",
    "let else",
    "Matrix",
    "? operator",
    "try_from",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     54,
     59
    ]
   }
  },
  {
   "title": "checked_mul",
   "slug": "checked-mul",
   "summary": "Računska operacija koja umesto pogrešnog broja vraća None kad rezultat ne staje u tip.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_add_signed",
    "Digit by digit",
    "Factorial",
    "i32::MIN and i32::MAX",
    "Math",
    "overflowing_add",
    "saturating_mul",
    "wrapping_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     7,
     326
    ]
   }
  },
  {
   "title": "chunk_by",
   "slug": "chunk-by",
   "summary": "Deli isečak na grupe suseda koji zajedno ispunjavaju uslov.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunks",
    "dedup",
    "Grouping consecutive runs",
    "Skipping duplicates",
    "Slice",
    "Sorting",
    "split",
    "windows"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     38,
     40,
     47,
     91,
     102,
     187,
     218,
     259,
     266,
     267,
     314,
     325,
     347,
     354,
     356,
     391,
     420,
     443,
     447,
     467
    ]
   }
  },
  {
   "title": "Chunked reading",
   "serbian": "Čitanje u delovima",
   "slug": "citanje-u-delovima",
   "summary": "Izvor daje podatke u komadima svoje veličine, a program iz njih sastavlja tačno onoliko koliko mu treba, i čuva ostatak za sledeći put.",
   "groups": [
    "topics"
   ],
   "related": [
    "Array",
    "copy_from_slice",
    "extend",
    "impl and methods",
    "impl Fn",
    "Length prefix",
    "Simulation",
    "VecDeque"
   ],
   "problems": {
    "topics": [
     157,
     158
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "chunks",
   "slug": "chunks",
   "summary": "Deli niz na uzastopne komade iste veličine, bez kopiranja i bez računanja indeksa.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunk_by",
    "chunks_exact",
    "enumerate",
    "Long multiplication",
    "Slice",
    "step_by",
    "Vec",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     24,
     25,
     43,
     67,
     72,
     212,
     221,
     307,
     315,
     318,
     327,
     363,
     393,
     415,
     477,
     480,
     482,
     493
    ]
   }
  },
  {
   "title": "chunks_exact",
   "slug": "chunks-exact",
   "summary": "Seče isečak na susedne delove iste dužine, bez preklapanja; ostatak se preskače.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunks",
    "Slice",
    "step_by",
    "windows",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     30,
     81,
     136,
     137,
     154,
     211,
     277,
     280,
     286,
     405,
     449
    ]
   }
  },
  {
   "title": "Clearing the lowest set bit",
   "serbian": "Brisanje najnižeg bita",
   "slug": "brisanje-najnizeg-bita",
   "summary": "Izraz n & (n − 1) gasi najnižu jedinicu broja i ne dira ostale, pa se preko jedinica prelazi bez zadržavanja na nulama.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Gosper's hack",
    "trailing_zeros and count_ones",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     191,
     201,
     231,
     338,
     342,
     349,
     352,
     461,
     464,
     465,
     481
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "clone",
   "slug": "clone",
   "summary": "Pravi zasebnu kopiju vrednosti. U Rustu se takva kopija vidi u kodu, pa se vidi i šta košta.",
   "groups": [
    "rust"
   ],
   "related": [
    "Backtracking",
    "into_values",
    "Lifetimes",
    "Slice",
    "String",
    "take",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     39,
     40,
     46,
     47,
     51,
     73,
     77,
     78,
     90,
     94,
     95,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     126,
     141,
     142,
     144,
     145,
     160,
     173,
     199,
     216,
     226,
     235,
     250,
     254,
     257,
     270,
     272,
     285,
     289,
     293,
     297,
     298,
     314,
     337,
     366,
     384,
     404,
     426,
     428,
     429,
     430,
     431,
     449,
     450,
     486,
     491,
     499
    ]
   }
  },
  {
   "title": "Combinations",
   "serbian": "Kombinacije",
   "slug": "kombinacije",
   "summary": "Izbor u kom nije bitno kojim redom su elementi uzeti. Većina grešaka dolazi od toga što se isti izbor prebroji više puta.",
   "groups": [
    "topics"
   ],
   "related": [
    "Backtracking",
    "Binomial coefficients",
    "Catalan numbers",
    "Factorial",
    "Gosper's hack",
    "Knapsack",
    "Permutations",
    "Pruning",
    "Skipping duplicates",
    "Subsets"
   ],
   "problems": {
    "topics": [
     39,
     40,
     62,
     77,
     93,
     216,
     254,
     401
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Complement lookup",
   "serbian": "Traženje dopune",
   "slug": "trazenje-dopune",
   "summary": "Umesto da tražiš par, za svaki element izračunaj šta mu tačno nedostaje i proveri da li si to već video.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "HashMap",
    "Hash table"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     1,
     15,
     18,
     167,
     170,
     325,
     336,
     421,
     437,
     454,
     465,
     473
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Complete binary tree",
   "serbian": "Potpuno binarno stablo",
   "slug": "potpuno-binarno-stablo",
   "summary": "Svi nivoi su puni, osim možda poslednjeg, a on je popunjen sleva bez rupa. Zato broj čvorova određuje ceo oblik, a redni broj čvora je put do njega.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Balanced tree",
    "BinaryHeap",
    "Binary representation",
    "Binary search",
    "Binary search tree",
    "Binary tree",
    "Level-order traversal",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     222
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Conditional aggregation",
   "serbian": "Uslovni agregat (CASE WHEN)",
   "slug": "uslovni-agregat",
   "summary": "Uslov se stavi u sam agregat, pa jedan prolaz kroz grupu daje više brojeva: sve, samo neke, i njihov udeo.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Counting",
    "Databases",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     262
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "const",
   "slug": "const",
   "summary": "Vrednost poznata već pri prevođenju. Ne pravi se u toku rada i ne može da se promeni.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "Direct addressing",
    "Lifetimes",
    "match"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     12,
     13,
     43,
     65,
     67,
     69,
     72,
     123,
     125,
     126,
     141,
     148,
     190,
     191,
     200,
     202,
     204,
     205,
     207,
     210,
     215,
     231,
     246,
     263,
     273,
     288,
     305,
     306,
     316,
     326,
     342,
     345,
     349,
     351,
     367,
     372,
     387,
     390,
     392,
     393,
     401,
     405,
     412,
     414,
     415,
     417,
     423,
     441,
     457,
     464,
     466,
     487,
     489,
     490,
     500
    ]
   }
  },
  {
   "title": "Constraint propagation",
   "serbian": "Širenje ograničenja",
   "slug": "sirenje-ogranicenja",
   "summary": "Iz svake odluke odmah izvuci sve što je njome iznuđeno, pa tek onda pogađaj.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Algorithm X",
    "Backtracking",
    "Bitmask",
    "Minimum remaining values",
    "Simulation"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     37,
     425
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Convex hull",
   "serbian": "Konveksni omotač",
   "slug": "konveksni-omotac",
   "summary": "Najmanji konveksan poligon koji sadrži sve tačke, kao gumica zategnuta oko eksera; pravi se uređivanjem i jednim prolazom u svakom smeru.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cross product",
    "Greedy",
    "Monotonic stack",
    "Sorting",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     469
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Coordinate compression",
   "serbian": "Sažimanje koordinata",
   "slug": "sazimanje-koordinata",
   "summary": "Umesto svih mogućih vrednosti na osi gledaju se samo one koje se stvarno pojavljuju, jer se između njih ništa ne menja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "dedup",
    "Intervals",
    "Inversions",
    "Matrix",
    "partition_point",
    "Prefix sums",
    "Sweep line"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     223,
     327,
     446,
     493
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "copy_from_slice",
   "slug": "copy-from-slice",
   "summary": "Prepisuje ceo isečak preko drugog iste dužine, u jednom potezu.",
   "groups": [
    "rust"
   ],
   "related": [
    "copy_within",
    "extend",
    "In-place modification",
    "Slice",
    "splice",
    "split_at_mut",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     68,
     88,
     157,
     158,
     186,
     189,
     265,
     283,
     286,
     308,
     312,
     329,
     344,
     405,
     416,
     417,
     474,
     481,
     494
    ]
   }
  },
  {
   "title": "copy_within",
   "slug": "copy-within",
   "summary": "Prepisuje deo isečka na drugo mesto u istom isečku, i kad se delovi preklapaju.",
   "groups": [
    "rust"
   ],
   "related": [
    "copy_from_slice",
    "In-place modification",
    "Read and write pointers",
    "Slice",
    "splice",
    "split_at_mut"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     71,
     88,
     189,
     393,
     402,
     480
    ]
   }
  },
  {
   "title": "Counting",
   "serbian": "Prebrojavanje",
   "slug": "prebrojavanje",
   "summary": "Za svaki element se pamti koliko puta se pojavljuje, pa redosled prestaje da bude bitan.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Canonical form",
    "Direct addressing",
    "Dutch national flag",
    "entry",
    "HashMap",
    "Hash table",
    "Parity",
    "Sliding window",
    "Sorting",
    "Sweep line"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     30,
     31,
     32,
     47,
     49,
     75,
     76,
     80,
     82,
     87,
     137,
     159,
     164,
     169,
     177,
     182,
     185,
     192,
     212,
     215,
     229,
     241,
     242,
     259,
     266,
     267,
     274,
     276,
     277,
     287,
     289,
     295,
     296,
     299,
     301,
     314,
     317,
     324,
     331,
     340,
     347,
     348,
     350,
     357,
     358,
     381,
     382,
     383,
     387,
     389,
     395,
     398,
     409,
     419,
     420,
     422,
     423,
     424,
     432,
     438,
     440,
     447,
     451,
     460,
     463,
     482,
     485,
     487
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Counting bits by position",
   "serbian": "Brojanje bitova po mestu",
   "slug": "brojanje-bitova-po-mestu",
   "summary": "Za svako od 32 mesta se posebno broji koliko brojeva tu ima jedinicu; ostatak deljenja otkriva bitove traženog broja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bit packing",
    "Bit shifts",
    "Counting",
    "Finite automaton",
    "Hamming distance",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     137,
     169,
     287,
     289,
     477
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Cross product",
   "serbian": "Vektorski proizvod",
   "slug": "vektorski-proizvod",
   "summary": "Dva množenja i jedno oduzimanje kažu da li se skreće levo, desno ili ide pravo, bez uglova i bez deljenja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Convex hull",
    "Greatest common divisor",
    "i64::from",
    "Math",
    "sort_by"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     149,
     469
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "cycle",
   "serbian": "Ponavljanje iteratora ukrug",
   "slug": "cycle",
   "summary": "Kad iterator dođe do kraja, kreće od početka, i tako bez prestanka. Služi za obrasce, boje i dežurstva koja se ponavljaju.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "repeat",
    "Round robin",
    "step_by",
    "take",
    "take_while",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     412,
     481
    ]
   }
  },
  {
   "title": "Cycle and stride",
   "slug": "ciklus-i-korak",
   "summary": "Kad se obrazac ponavlja, položaj se računa ostatkom pri deljenju, a ponavljanja se obilaze skokovima.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary lifting",
    "Math",
    "Pigeonhole principle",
    "Simulation",
    "step_by"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     6,
     61,
     189,
     372,
     418,
     466
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Cyclic sort",
   "serbian": "Ciklična zamena",
   "slug": "ciklicna-zamena",
   "summary": "Kad broj sam kaže gde mu je mesto, niz se uređuje zamenama, bez poređenja i bez dodatne memorije.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Direct addressing",
    "In-place modification",
    "mem::swap",
    "Permutations",
    "Sign as a marker",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     41,
     189,
     268,
     442,
     448
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Dancing links",
   "serbian": "Plešući linkovi",
   "slug": "plesuci-linkovi",
   "summary": "Čvor izbačen iz dvostruko povezane liste i dalje pamti svoje susede. Zato se izbacivanje poništava u O(1), bez traženja, ako se radi obrnutim redom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Algorithm X",
    "Backtracking",
    "Doubly linked list",
    "Node skipping",
    "Sliding window",
    "Sorting",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     480
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Databases",
   "serbian": "Baze podataka",
   "slug": "baze-podataka",
   "summary": "Podaci su u tabelama, a upit kaže šta treba dobiti; kojim putem, bira sama baza.",
   "groups": [
    "topics"
   ],
   "related": [
    "Adjacent rows",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Ranking",
    "Relational table",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "problems": {
    "topics": [
     175,
     176,
     177,
     178,
     180,
     181,
     182,
     183,
     184,
     185,
     196,
     197,
     262
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "dedup",
   "slug": "dedup",
   "summary": "Metoda na Vec koja od uzastopnih jednakih elemenata ostavlja samo prvi.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunk_by",
    "Grouping consecutive runs",
    "HashSet",
    "Read and write pointers",
    "retain",
    "Skipping duplicates",
    "sort_unstable_by_key",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     26,
     83,
     218,
     241,
     327,
     349,
     356,
     414,
     446,
     493
    ]
   }
  },
  {
   "title": "Default",
   "slug": "default",
   "summary": "Osobina tipa koji ima prirodnu „praznu“ ili početnu vrednost, dostupnu preko Default::default().",
   "groups": [
    "rust"
   ],
   "related": [
    "HashMap",
    "impl and methods",
    "mem::take",
    "or_default",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     155,
     170,
     208,
     211,
     225,
     232,
     295,
     352,
     362,
     364,
     380,
     381,
     425
    ]
   }
  },
  {
   "title": "Deleting rows",
   "serbian": "Brisanje redova",
   "slug": "brisanje-redova",
   "summary": "DELETE uklanja redove koji ispunjavaju uslov. Kad uslov gleda istu tabelu, odluka mora da bude gotova pre prvog brisanja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Relational table",
    "Self join",
    "Subquery",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     196
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Depth-first search",
   "serbian": "Pretraga u dubinu",
   "slug": "pretraga-u-dubinu",
   "summary": "Idi jednim putem dok može, pa se vrati do poslednjeg raskršća i kreni drugim.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Breadth-first search",
    "Flood fill",
    "Grid traversal",
    "Matrix",
    "Pruning",
    "Recursion",
    "Stack",
    "Three-color DFS"
   ],
   "problems": {
    "topics": [
     207,
     210,
     298,
     332,
     339,
     341,
     364,
     366,
     386,
     430,
     437
    ],
    "techniques": [
     79,
     94,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     107,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     124,
     126,
     129,
     130,
     133,
     138,
     144,
     145,
     199,
     200,
     207,
     210,
     211,
     212,
     226,
     250,
     257,
     261,
     269,
     298,
     302,
     314,
     323,
     329,
     332,
     333,
     339,
     341,
     364,
     366,
     386,
     399,
     403,
     404,
     417,
     419,
     429,
     430,
     437,
     463,
     472,
     488,
     489,
     490,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Diagonal traversal",
   "serbian": "Obilazak po dijagonalama",
   "slug": "obilazak-po-dijagonalama",
   "summary": "Polja jedne dijagonale imaju isti zbir ili istu razliku reda i kolone, pa se početak i kraj svake znaju bez hodanja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Direct addressing",
    "Dynamic programming",
    "Edit distance",
    "Matrix",
    "Matrix transpose",
    "N-Queens",
    "Parity",
    "rev",
    "Simulation",
    "Spiral traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     498
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Difference array",
   "serbian": "Niz razlika",
   "slug": "niz-razlika",
   "summary": "Umesto vrednosti se pamte promene između suseda, pa dodavanje celom delu niza košta samo dva upisa.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Coordinate compression",
    "Counting",
    "Direct addressing",
    "Fenwick tree",
    "Intervals",
    "Prefix sums",
    "scan",
    "Sweep line"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     253,
     370
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Difference from minimum",
   "serbian": "Razlika od minimuma",
   "slug": "razlika-od-minimuma",
   "summary": "Umesto vrednosti se čuva njena razlika od tekućeg minimuma, a znak razlike nosi podatak koji bi inače trebalo pamtiti posebno.",
   "groups": [
    "techniques"
   ],
   "related": [
    "i64::from",
    "Prefix maxima",
    "push and pop",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     155
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Digital root",
   "serbian": "Digitalni koren",
   "slug": "digitalni-koren",
   "summary": "Cifra koja ostane kad se cifre broja sabiraju dok ne ostane samo jedna. Zavisi jedino od ostatka pri deljenju sa 9, pa se dobija bez ijednog sabiranja cifara.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Digit by digit",
    "div_euclid",
    "Greatest common divisor",
    "Math",
    "Modular arithmetic",
    "Simulation"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     258
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Digit by digit",
   "serbian": "Cifra po cifra",
   "slug": "cifra-po-cifra",
   "summary": "Broj se rastavlja deljenjem sa 10 i sastavlja množenjem sa 10, bez pretvaranja u tekst.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Carry propagation",
    "Digital root",
    "Digit DP",
    "Long multiplication",
    "Math",
    "parse",
    "rev",
    "Roman numerals"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     7,
     8,
     9,
     12,
     29,
     43,
     66,
     67,
     69,
     129,
     165,
     168,
     171,
     190,
     191,
     201,
     202,
     231,
     233,
     258,
     273,
     306,
     326,
     338,
     342,
     371,
     372,
     400,
     405,
     415,
     440,
     445,
     461,
     470,
     476,
     479
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Digit DP",
   "serbian": "Dinamičko programiranje po ciframa",
   "slug": "cifarski-dp",
   "summary": "Koliko brojeva do granice ima neko svojstvo cifara: prati se granica cifru po cifru, a slobodan ostatak se ne nabraja nego računa.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Combinations",
    "Digit by digit",
    "Dynamic programming",
    "Finite automaton",
    "Lexicographic order",
    "Memoization",
    "Prefix sums",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     248
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Dijkstra's algorithm",
   "serbian": "Dajkstrin algoritam",
   "slug": "dajkstrin-algoritam",
   "summary": "Najjeftiniji put kroz mrežu: iz gomile uvek izađe najjeftinije poznato mesto, i od tada je njegova cena konačna.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Breadth-first search",
    "Direct addressing",
    "Dynamic programming",
    "Greedy",
    "Grid traversal",
    "Minimax",
    "Reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     64,
     407,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Direct addressing",
   "serbian": "Direktno adresiranje",
   "slug": "direktno-adresiranje",
   "summary": "Vrednost je ujedno indeks u niz, pa pretraga ne traži ni heš ni poređenje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "as_bytes",
    "Bitmask",
    "const",
    "Counting",
    "Cyclic sort",
    "HashMap",
    "Hash table",
    "Sign as a marker"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     3,
     12,
     13,
     17,
     28,
     30,
     31,
     36,
     41,
     56,
     76,
     82,
     115,
     125,
     133,
     159,
     170,
     187,
     190,
     191,
     202,
     205,
     208,
     211,
     242,
     246,
     252,
     266,
     268,
     287,
     288,
     290,
     326,
     340,
     347,
     349,
     350,
     352,
     353,
     362,
     379,
     383,
     387,
     388,
     389,
     392,
     393,
     395,
     405,
     407,
     409,
     412,
     423,
     424,
     435,
     436,
     438,
     442,
     444,
     448,
     451,
     460,
     467,
     496,
     498,
     500
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Directed acyclic graph",
   "serbian": "Usmeren graf bez krugova",
   "slug": "usmeren-graf-bez-krugova",
   "summary": "Graf čije grane imaju smer, a nijednim putem se ne može vratiti na početak. Zato postoji redosled u kom je sve što je potrebno već izračunato.",
   "groups": [
    "structures"
   ],
   "related": [
    "Dynamic programming",
    "Graph",
    "Kahn's algorithm",
    "Level-order traversal",
    "Memoization",
    "Three-color DFS",
    "Topological sort"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     329
    ],
    "rust": []
   }
  },
  {
   "title": "div_euclid",
   "slug": "div-euclid",
   "summary": "Celobrojno deljenje koje sa pozitivnim deliocem uvek zaokružuje naniže, i za negativne brojeve. Par mu je rem_euclid, ostatak koji nikad nije negativan.",
   "groups": [
    "rust"
   ],
   "related": [
    "abs_diff",
    "Cycle and stride",
    "Digital root",
    "Math",
    "Modular arithmetic",
    "try_from",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     220,
     258,
     457
    ]
   }
  },
  {
   "title": "Divide and conquer",
   "serbian": "Podeli pa vladaj",
   "slug": "podeli-pa-vladaj",
   "summary": "Podeli zadatak na nezavisne polovine, reši svaku, pa od dva odgovora sastavi jedan.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Dynamic programming",
    "Fast exponentiation",
    "Interval DP",
    "Kadane's algorithm",
    "Karatsuba algorithm",
    "Merging sorted arrays",
    "Nearest smaller element",
    "Recursion",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     23,
     43,
     50,
     53,
     81,
     84,
     95,
     105,
     106,
     108,
     109,
     116,
     121,
     148,
     153,
     154,
     163,
     190,
     191,
     198,
     218,
     227,
     241,
     255,
     374,
     385,
     395,
     426,
     427,
     431
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Doubling",
   "serbian": "Udvostručavanje",
   "slug": "udvostrucavanje",
   "summary": "Korak se u svakom krugu udvostruči, pa se i do ogromnih vrednosti stiže za nekoliko desetina koraka.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary lifting",
    "Binary search",
    "Bit manipulation",
    "Bit shifts",
    "Exponential search",
    "Fast exponentiation",
    "Gray code",
    "Math",
    "Matrix exponentiation",
    "Recursion",
    "Subsets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     26,
     29,
     34,
     39,
     50,
     70,
     78,
     80,
     89,
     90,
     221,
     228,
     320,
     330,
     338,
     371,
     394,
     459,
     466,
     471,
     476
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Doubly linked list",
   "serbian": "Dvostruko povezana lista",
   "slug": "dvostruko-povezana-lista",
   "summary": "Lista u kojoj svaki čvor zna i sledećeg i prethodnog. Čvor se iz nje izbaci u O(1), bez traženja, ali svaka izmena mora da popravi veze u oba smera.",
   "groups": [
    "structures"
   ],
   "related": [
    "Dummy head node",
    "Free list",
    "Linked list",
    "LRU cache",
    "Node skipping",
    "Rc and RefCell",
    "Stack",
    "VecDeque",
    "Weak"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     146,
     426,
     430,
     432,
     460,
     480
    ],
    "rust": []
   }
  },
  {
   "title": "DP on trees",
   "serbian": "DP na stablu",
   "slug": "dp-na-stablu",
   "summary": "Za svaki čvor se izračuna po jedan najbolji rezultat za svako njegovo stanje, na primer „izabran“ i „nije izabran“, i to iz istih brojeva njegove dece.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary tree",
    "Bottom-up tree recursion",
    "Dynamic programming",
    "Greedy",
    "Memoization",
    "Rerooting",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     337
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "DP over prefixes",
   "serbian": "DP nad prefiksima",
   "slug": "dp-nad-prefiksima",
   "summary": "Dinamičko programiranje nad tekstom ili nizom u kom je stanje dužina početka: „da li se (ili na koliko načina) prvih i znakova može rastaviti“.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Breadth-first search",
    "Dynamic programming",
    "HashSet",
    "Memoization",
    "Pruning",
    "Rolling array",
    "Strings",
    "Trie"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     139,
     140,
     198,
     213,
     410,
     472
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Drop",
   "slug": "drop",
   "summary": "Kod koji se sam izvrši kad vrednost nestane. Služi da se vrati, zatvori ili očisti ono što je vrednost držala, i kad se izađe ranije.",
   "groups": [
    "rust"
   ],
   "related": [
    "impl and methods",
    "impl Iterator",
    "mem::take",
    "Morris traversal",
    "Option<Box<T>>",
    "Rc and RefCell",
    "Weak"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     173,
     225
    ]
   }
  },
  {
   "title": "Dummy head node",
   "serbian": "Čuvar na početku liste",
   "slug": "cuvar-na-pocetku-liste",
   "summary": "Lažni čvor ispred prvog, zbog kog početak liste prestaje da bude poseban slučaj.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Appending to a list tail",
    "In-place modification",
    "Linked list",
    "Merging sorted arrays",
    "&mut Option",
    "Option::insert"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     82,
     146,
     203,
     369,
     432,
     445,
     460
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Dutch national flag",
   "serbian": "Holandska zastava",
   "slug": "holandska-zastava",
   "summary": "Deli niz na manje, jednake i veće u jednom prolazu, sa tri pokazivača i bez dodatne memorije.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Counting",
    "In-place modification",
    "Quickselect",
    "Read and write pointers",
    "Sorting",
    "Stable partition",
    "swap and reverse",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     75,
     215,
     324,
     462
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Dynamic programming",
   "serbian": "Dinamičko programiranje",
   "slug": "dinamicko-programiranje",
   "summary": "Veliki zadatak se rešava iz odgovora na manje, a svaki manji se računa samo jednom.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Brute force",
    "Catalan numbers",
    "Digit DP",
    "DP on trees",
    "DP over prefixes",
    "Edit distance",
    "Fibonacci numbers",
    "Greedy",
    "Grid traversal",
    "Interval DP",
    "Kadane's algorithm",
    "Knapsack",
    "Matrix",
    "Matrix exponentiation",
    "Memoization",
    "Myers' bit-parallel algorithm",
    "Prefix maxima",
    "Recursion",
    "Rolling array",
    "State machine DP"
   ],
   "problems": {
    "topics": [
     174,
     188,
     198,
     213,
     221,
     241,
     256,
     264,
     265,
     276,
     279,
     294,
     300,
     309,
     312,
     313,
     322,
     329,
     337,
     338,
     343,
     351,
     354,
     361,
     368,
     375,
     376,
     377,
     397,
     403,
     410,
     413,
     416,
     446,
     464,
     465,
     467,
     471,
     472,
     473,
     474,
     486,
     487,
     488,
     494
    ],
    "techniques": [
     5,
     10,
     22,
     32,
     39,
     40,
     44,
     45,
     53,
     55,
     62,
     63,
     64,
     70,
     72,
     85,
     87,
     91,
     95,
     96,
     97,
     115,
     118,
     119,
     120,
     121,
     122,
     123,
     131,
     132,
     139,
     152,
     161,
     221,
     247,
     264,
     292,
     294,
     300,
     309,
     312,
     313,
     322,
     329,
     330,
     338,
     343,
     354,
     368,
     376,
     377,
     399,
     403,
     413,
     416,
     435,
     446,
     452,
     458,
     467,
     471,
     473,
     474,
     490,
     494
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Edit distance",
   "serbian": "Rastojanje izmene",
   "slug": "rastojanje-izmene",
   "summary": "Najmanji broj dodavanja, brisanja i zamena slova od jednog teksta do drugog; mera sličnosti dva teksta.",
   "groups": [
    "topics"
   ],
   "related": [
    "Breadth-first search",
    "Dynamic programming",
    "Grid traversal",
    "Myers' bit-parallel algorithm",
    "Rolling array",
    "String",
    "Strings",
    "Wildcard matching"
   ],
   "problems": {
    "topics": [
     72,
     161
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "entry",
   "slug": "entry",
   "summary": "Jednom pretragom nađe mesto u mapi i dozvoli da se popuni ako je prazno ili izmeni ako nije.",
   "groups": [
    "rust"
   ],
   "related": [
    "Counting",
    "get_or_insert_with",
    "HashMap",
    "Hash table",
    "if let",
    "into_values",
    "or_default"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     30,
     49,
     80,
     126,
     127,
     128,
     133,
     137,
     149,
     155,
     159,
     167,
     169,
     170,
     187,
     208,
     228,
     229,
     242,
     249,
     289,
     290,
     314,
     325,
     347,
     350,
     359,
     380,
     381,
     398,
     399,
     425,
     432,
     437,
     446,
     447,
     454,
     494
    ]
   }
  },
  {
   "title": "enum",
   "slug": "enum",
   "summary": "Tip čija je vrednost uvek tačno jedna od nabrojanih mogućnosti, svaka sa svojim podacima.",
   "groups": [
    "rust"
   ],
   "related": [
    "Finite automaton",
    "if let",
    "match",
    "match guards",
    "Ordering"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     8,
     36,
     150,
     225,
     339,
     341,
     364,
     385,
     434
    ]
   }
  },
  {
   "title": "enumerate",
   "slug": "enumerate",
   "summary": "Uz svaki element iz prolaska daje i njegov redni broj.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "chain",
    "HashMap",
    "Vec",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     3,
     5,
     6,
     14,
     15,
     23,
     28,
     34,
     36,
     39,
     40,
     42,
     45,
     48,
     52,
     55,
     63,
     64,
     65,
     68,
     72,
     73,
     76,
     78,
     84,
     85,
     87,
     90,
     97,
     103,
     110,
     115,
     120,
     121,
     124,
     134,
     159,
     162,
     174,
     200,
     205,
     209,
     211,
     238,
     241,
     243,
     245,
     250,
     254,
     265,
     286,
     287,
     289,
     293,
     296,
     300,
     302,
     304,
     308,
     309,
     311,
     315,
     316,
     317,
     318,
     334,
     336,
     340,
     363,
     387,
     392,
     395,
     396,
     398,
     401,
     419,
     422,
     424,
     438,
     442,
     451,
     453,
     463,
     464,
     487,
     489,
     490,
     491,
     498,
     499
    ]
   }
  },
  {
   "title": "Escaping",
   "serbian": "Znak za izuzetak",
   "slug": "escaping",
   "summary": "Znak koji inače ima posebno značenje piše se drugačije kad je deo sadržaja, pa čitač nikad ne mora da pogađa.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Finite automaton",
    "Length prefix",
    "mem::take",
    "Recursive descent parsing",
    "split",
    "String",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     271
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Eulerian path",
   "serbian": "Ojlerov put",
   "slug": "ojlerov-put",
   "summary": "Put kroz graf koji svaku vezu prelazi tačno jednom. Da li postoji vidi se iz broja veza po čvoru, a Hirholcerov postupak ga nađe u linearnom vremenu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Depth-first search",
    "Graph",
    "Greedy",
    "Kahn's algorithm",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     332
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Euler's theorem",
   "serbian": "Ojlerova teorema",
   "slug": "ojlerova-teorema",
   "summary": "Stepeni se pri računanju sa ostatkom ponavljaju, a teorema unapred kaže na koliko koraka. Zato se ogroman izložilac svede na mali.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cycle and stride",
    "Digit by digit",
    "Fast exponentiation",
    "Greatest common divisor",
    "Math",
    "Modular arithmetic",
    "Trial division"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     372
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Expand around center",
   "serbian": "Širenje iz centra",
   "slug": "sirenje-iz-centra",
   "summary": "Umesto da se biraju krajevi, bira se sredina, pa se deo širi na obe strane dok uslov važi.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Dynamic programming",
    "Manacher's algorithm",
    "Palindrome",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     5,
     132
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Exponential search",
   "serbian": "Eksponencijalna pretraga",
   "slug": "eksponencijalna-pretraga",
   "summary": "Granica se traži skokovima 1, 2, 4, 8, pa se polovi samo poslednji skok; cena zavisi od udaljenosti, a ne od dužine niza.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Doubling",
    "Interpolation search",
    "Inverted index",
    "Merging sorted arrays",
    "partition_point",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     244,
     264,
     275,
     278,
     350
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "extend",
   "slug": "extend",
   "summary": "Dodaje u Vec sve iz iteratora ili isečka odjednom, umesto poziva push za svaki element.",
   "groups": [
    "rust"
   ],
   "related": [
    "chain",
    "flat_map",
    "partition",
    "push and pop",
    "rev",
    "Slice",
    "Vec",
    "Vec::insert",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     54,
     77,
     78,
     86,
     90,
     102,
     103,
     104,
     107,
     108,
     112,
     113,
     114,
     116,
     117,
     118,
     129,
     157,
     188,
     199,
     210,
     214,
     216,
     226,
     236,
     239,
     254,
     264,
     272,
     281,
     283,
     297,
     305,
     307,
     310,
     314,
     339,
     341,
     360,
     364,
     386,
     391,
     394,
     404,
     428,
     429,
     430,
     431,
     449,
     454,
     482,
     489,
     495,
     497,
     498
    ]
   }
  },
  {
   "title": "f64",
   "slug": "f64",
   "summary": "Decimalan broj sa oko 16 značajnih cifara. Računa brzo, ali zaokružuje posle svake operacije.",
   "groups": [
    "rust"
   ],
   "related": [
    "Fast exponentiation",
    "i32::MIN and i32::MAX",
    "i64::from",
    "Math",
    "Ordering",
    "parse"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     50,
     65,
     270,
     272,
     279,
     295,
     319,
     346,
     399,
     441,
     458,
     478,
     479,
     480,
     483,
     492
    ]
   }
  },
  {
   "title": "Factorial",
   "serbian": "Faktorijel",
   "slug": "faktorijel",
   "summary": "Proizvod svih brojeva od 1 do n. Kaže na koliko načina može da se poređa n različitih stvari.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binomial coefficients",
    "checked_mul",
    "Combinations",
    "Factorial number system",
    "Heap's algorithm",
    "Math",
    "Permutations",
    "sum and product"
   ],
   "problems": {
    "topics": [
     46,
     47,
     60,
     119,
     172,
     267
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Factorial number system",
   "serbian": "Faktorijelni brojni sistem",
   "slug": "faktorijelni-brojni-sistem",
   "summary": "Zapis broja u kom mesta vrede 1!, 2!, 3!... Cifre tog zapisa direktno opisuju redosled elemenata.",
   "groups": [
    "topics"
   ],
   "related": [
    "Digit by digit",
    "Factorial",
    "Lexicographic order",
    "Math",
    "Permutations",
    "Vec::remove"
   ],
   "problems": {
    "topics": [
     60
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Fast exponentiation",
   "serbian": "Brzo stepenovanje",
   "slug": "brzo-stepenovanje",
   "summary": "Stepen sa ogromnim izložiocem u nekoliko desetina množenja, preko kvadriranja i bitova izložioca.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bit shifts",
    "Branchless search",
    "Divide and conquer",
    "Doubling",
    "Euler's theorem",
    "f64",
    "leading_zeros and ilog2",
    "Math",
    "Matrix exponentiation",
    "pow",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     50,
     70,
     276,
     343,
     372
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Fenwick tree",
   "serbian": "Fenvikovo stablo",
   "slug": "fenvikovo-stablo",
   "summary": "Zbir prvih k elemenata niza koji se stalno menja. I izmena i pitanje su O(log n), u jednom nizu iste dužine kao podaci.",
   "groups": [
    "techniques",
    "structures"
   ],
   "related": [
    "Binary representation",
    "Clearing the lowest set bit",
    "Coordinate compression",
    "Difference array",
    "Inversions",
    "Matrix",
    "Prefix sums",
    "Ranking",
    "Segment tree",
    "Square root decomposition",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     307,
     308,
     315,
     327,
     354,
     370,
     406,
     493
    ],
    "structures": [
     307,
     308,
     315,
     327,
     354,
     370,
     406,
     493
    ],
    "rust": []
   }
  },
  {
   "title": "Fibonacci numbers",
   "serbian": "Fibonačijevi brojevi",
   "slug": "fibonacijevi-brojevi",
   "summary": "Niz u kom je svaki broj zbir prethodna dva. Pojavljuje se kad god do cilja vode tačno dva poslednja koraka.",
   "groups": [
    "topics"
   ],
   "related": [
    "Catalan numbers",
    "Dynamic programming",
    "Math",
    "Matrix exponentiation",
    "Memoization",
    "Recursion"
   ],
   "problems": {
    "topics": [
     70,
     91
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "fill",
   "slug": "fill",
   "summary": "Upisuje istu vrednost u ceo isečak, jednim pozivom umesto petlje.",
   "groups": [
    "rust"
   ],
   "related": [
    "clone",
    "In-place modification",
    "resize",
    "rotate_left and rotate_right",
    "Slice",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     66,
     67,
     73,
     75,
     80,
     200,
     204,
     252,
     283,
     294,
     407,
     417
    ]
   }
  },
  {
   "title": "Finite automaton",
   "serbian": "Konačni automat",
   "slug": "konacni-automat",
   "summary": "Nekoliko stanja i pravila prelaska: šta znači sledeći znak zavisi od trenutnog stanja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "enum",
    "Knuth-Morris-Pratt",
    "match guards",
    "Recursive descent parsing",
    "Shift-And",
    "Simulation",
    "Strings",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     8,
     10,
     65,
     137,
     193,
     393,
     434,
     468
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "First row and column as markers",
   "serbian": "Oznake u prvom redu i koloni",
   "slug": "oznake-u-prvom-redu-i-koloni",
   "summary": "Beleška o svakom redu i svakoj koloni tabele čuva se u samoj tabeli, u poljima čiji sadržaj ionako neće preživeti.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Direct addressing",
    "In-place modification",
    "Matrix",
    "mem::take",
    "Sign as a marker",
    "split_first and split_last"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     73
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Fisher-Yates shuffle",
   "serbian": "Fišer-Jejtsovo mešanje",
   "slug": "fiser-jejtsovo-mesanje",
   "summary": "Slučajan raspored niza u jednom prolazu, tako da je svih n! rasporeda jednako verovatno: na svako mesto redom dolazi slučajan od preostalih.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Factorial",
    "In-place modification",
    "Permutations",
    "Random numbers",
    "Reservoir sampling",
    "Sorting",
    "swap and reverse",
    "swap_remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     384
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "flat_map",
   "slug": "flat-map",
   "summary": "Svaki element pretvara u više njih, a sve dobijene grupe nadovezuje u jedan niz.",
   "groups": [
    "rust"
   ],
   "related": [
    "chain",
    "enumerate",
    "HashSet",
    "push and pop",
    "Sweep line",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     17,
     56,
     79,
     100,
     101,
     112,
     212,
     218,
     251,
     444
    ]
   }
  },
  {
   "title": "Flood fill",
   "serbian": "Popunjavanje oblasti",
   "slug": "popunjavanje-oblasti",
   "summary": "Od jednog polja se šire na sva susedna iste vrste, dok se ne obuhvati cela povezana oblast. Kao kofa sa bojom u programu za crtanje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Depth-first search",
    "Grid traversal",
    "In-place modification",
    "Matrix",
    "Stack",
    "Union-Find",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     130,
     200,
     302,
     305,
     407,
     417,
     419,
     463
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "fold",
   "slug": "fold",
   "summary": "Prolazi kroz iterator i usput nosi jednu vrednost. Na kraju vraća samo nju.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "checked_mul",
    "enumerate",
    "flat_map",
    "Kadane's algorithm",
    "scan",
    "sum and product"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     53,
     77,
     81,
     91,
     118,
     136,
     154,
     164,
     174,
     188,
     221,
     227,
     239,
     260,
     265,
     268,
     289,
     294,
     300,
     313,
     315,
     318,
     332,
     345,
     354,
     361,
     372,
     389,
     411,
     421,
     427,
     433,
     477,
     483,
     488,
     492,
     496
    ]
   }
  },
  {
   "title": "format!",
   "slug": "format",
   "summary": "Pravi tekst po šablonu. Isti šabloni važe i za println! i write!, a umeju da dopune nulama i poravnaju.",
   "groups": [
    "rust"
   ],
   "related": [
    "char::from",
    "enum",
    "parse",
    "String",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     43,
     93,
     100,
     179,
     228,
     257,
     273,
     288,
     297,
     299,
     401,
     428,
     449,
     471
    ]
   }
  },
  {
   "title": "Forward and backward passes",
   "serbian": "Dva prolaza u suprotnim smerovima",
   "slug": "dva-prolaza-u-suprotnim-smerovima",
   "summary": "Uslov koji gleda na obe strane razloži se na dva jednostrana. Jedan prolaz sleva reši levu stranu, drugi zdesna desnu, i rezultati se spoje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Dynamic programming",
    "Greedy",
    "Nearest smaller element",
    "Prefix maxima",
    "Prefix products",
    "Prefix sums",
    "rev",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     42,
     123,
     135,
     152,
     161,
     238,
     265,
     286,
     334,
     361,
     407,
     417,
     456,
     484,
     490
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Free list",
   "serbian": "Spisak slobodnih mesta",
   "slug": "spisak-slobodnih",
   "summary": "Slobodna mesta u nizu su povezana u lanac, a broj sledećeg stoji baš na slobodnom mestu, pa lanac ne troši dodatnu memoriju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bitmask",
    "Direct addressing",
    "Linked list",
    "mem::replace",
    "Stack",
    "swap_remove",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     379
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "from_be_bytes and to_be_bytes",
   "slug": "from-be-bytes-i-to-be-bytes",
   "summary": "Pretvaraju niz bajtova u ceo broj i nazad, sa zadatim redosledom: prvi bajt je najviši.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "as_bytes",
    "Bit manipulation",
    "Bit shifts",
    "Block-wise addition",
    "try_from"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     67,
     190,
     191,
     332,
     405,
     415,
     477
    ]
   }
  },
  {
   "title": "Game theory",
   "serbian": "Teorija igara",
   "slug": "teorija-igara",
   "summary": "Igre u dvoje bez slučajnosti i bez skrivenih podataka. Svako stanje je unapred dobijeno ili izgubljeno za onoga ko je na potezu, i to može da se izračuna.",
   "groups": [
    "topics"
   ],
   "related": [
    "Backtracking",
    "Dynamic programming",
    "Memoization",
    "Minimax",
    "Modular arithmetic",
    "Pruning",
    "Recursion",
    "Sprague-Grundy theorem",
    "Symmetry"
   ],
   "problems": {
    "topics": [
     292,
     294,
     375,
     464,
     486
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Geometric series",
   "serbian": "Geometrijski zbir",
   "slug": "geometrijski-zbir",
   "summary": "Zbir brojeva od kojih je svaki isti broj puta veći od prethodnog, 1 + k + k² + …, ima formulu, a po veličini ga određuje samo najveći član.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Arithmetic series",
    "Binary representation",
    "Binary search on the answer",
    "checked_mul",
    "Doubling",
    "Fast exponentiation",
    "Math",
    "Newton's method",
    "saturating_mul"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     483
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "get",
   "slug": "get",
   "summary": "Pristup elementu ili delu niza koji umesto prekida programa vraća None.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_add_signed",
    "let else",
    "Matrix",
    "? operator",
    "Slice",
    "wrapping_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     79,
     84,
     91,
     97,
     108,
     113,
     115,
     130,
     153,
     154,
     212,
     221,
     229,
     240,
     251,
     260,
     281,
     284,
     288,
     306,
     309,
     312,
     329,
     350,
     370,
     377,
     378,
     381,
     383,
     392,
     393,
     408,
     411,
     414,
     422,
     436,
     439,
     463,
     475,
     485,
     488
    ]
   }
  },
  {
   "title": "get_or_insert_with",
   "slug": "get-or-insert-with",
   "summary": "Daj ono što je unutra, a ako je prazno, prvo napravi novu vrednost.",
   "groups": [
    "rust"
   ],
   "related": [
    "HashMap",
    "In-place modification",
    "&mut Option",
    "Option::insert",
    "or_default"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     208,
     284,
     369
    ]
   }
  },
  {
   "title": "Gosper's hack",
   "serbian": "Gosperov postupak",
   "slug": "gosperov-postupak",
   "summary": "Nekoliko operacija nad bitovima koje sa jedne maske prelaze pravo na sledeću veću sa istim brojem jedinica.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Combinations",
    "Subsets",
    "trailing_zeros and count_ones"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     77,
     351,
     401
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Graph",
   "serbian": "Graf",
   "slug": "graf",
   "summary": "Čvorovi i veze među njima. Mnogi zadaci postaju laki tek kad se prepozna da su u stvari graf.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Backtracking",
    "Bidirectional BFS",
    "Binary tree",
    "Breadth-first search",
    "Candidate elimination",
    "Depth-first search",
    "Dijkstra's algorithm",
    "Directed acyclic graph",
    "Eulerian path",
    "Grid traversal",
    "HashMap",
    "Leaf peeling",
    "Topological sort",
    "Union-Find",
    "Weighted Union-Find"
   ],
   "problems": {
    "topics": [
     126,
     127,
     133,
     138,
     200,
     207,
     210,
     261,
     269,
     277,
     286,
     305,
     310,
     317,
     323,
     329,
     332,
     365,
     399,
     407,
     417,
     433,
     444,
     457,
     488,
     489,
     490,
     499
    ],
    "techniques": [],
    "structures": [
     126,
     127,
     133,
     207,
     210,
     261,
     269,
     277,
     310,
     323,
     332,
     399,
     417,
     433,
     444,
     489,
     490,
     499
    ],
    "rust": []
   }
  },
  {
   "title": "Gray code",
   "serbian": "Grejov kod",
   "slug": "grejov-kod",
   "summary": "Redosled svih n-bitnih brojeva u kom se svaka dva susedna razlikuju u tačno jednom bitu.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binary representation",
    "Bit manipulation",
    "Bitmask",
    "Subsets",
    "Symmetry",
    "trailing_zeros and count_ones"
   ],
   "problems": {
    "topics": [
     89
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Greatest common divisor",
   "serbian": "Najveći zajednički delilac",
   "slug": "najveci-zajednicki-delilac",
   "summary": "Najveći broj koji deli oba broja; njime se razlomak, smer ili razmera skraćuju na jedan zapis.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bezout's identity",
    "Bit shifts",
    "Canonical form",
    "Hash table",
    "Math",
    "trailing_zeros and count_ones",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     149,
     166,
     189,
     365
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Greedy",
   "serbian": "Pohlepni izbor",
   "slug": "pohlepni-izbor",
   "summary": "U svakom koraku se uzme ono što trenutno izgleda najbolje, bez vraćanja. Brzo je, ali mora da se dokaže.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Brute force",
    "Dynamic programming",
    "Intervals",
    "Interval scheduling",
    "Sorting",
    "Text wrapping",
    "Two pointers",
    "Wildcard matching"
   ],
   "problems": {
    "topics": [
     409,
     420,
     435,
     452,
     455
    ],
    "techniques": [
     11,
     12,
     13,
     44,
     45,
     55,
     56,
     68,
     89,
     122,
     134,
     135,
     253,
     280,
     316,
     321,
     330,
     332,
     334,
     343,
     358,
     376,
     392,
     397,
     402,
     406,
     410,
     420,
     421,
     435,
     452,
     455,
     465,
     466,
     484,
     495,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Grid traversal",
   "serbian": "Kretanje po mreži",
   "slug": "kretanje-po-mrezi",
   "summary": "Zadaci u kojima se ide sa polja na susedno polje tabele: koliko ima puteva, koji je najjeftiniji, dokle se stiže.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Binomial coefficients",
    "Breadth-first search",
    "Depth-first search",
    "Dijkstra's algorithm",
    "Dynamic programming",
    "Interleaving",
    "Matrix",
    "Multi-source BFS",
    "Rolling array"
   ],
   "problems": {
    "topics": [
     62,
     63,
     64,
     72,
     79,
     96,
     97,
     120,
     130,
     174,
     200,
     212,
     286,
     302,
     305,
     317,
     407,
     417,
     419,
     463,
     489,
     490,
     499
    ],
    "techniques": [
     329
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "GROUP BY and aggregates",
   "serbian": "GROUP BY i agregati",
   "slug": "group-by-i-agregati",
   "summary": "GROUP BY od svih redova sa istim ključem pravi jedan, a agregati (COUNT, SUM, MAX) kažu šta o grupi ostaje zapisano.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Conditional aggregation",
    "Counting",
    "Databases",
    "NULL in SQL",
    "Relational table",
    "Self join",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     176,
     177,
     178,
     180,
     182,
     184,
     185,
     196,
     262
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Grouping consecutive runs",
   "serbian": "Grupisanje uzastopnih",
   "slug": "grupisanje-uzastopnih",
   "summary": "Niz se deli na grupe istih susednih elemenata, a svaka se obradi odjednom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Canonical form",
    "chunk_by",
    "Counting",
    "dedup",
    "last_mut",
    "Read and write pointers",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     38,
     49,
     58,
     91,
     102,
     159,
     180,
     192,
     228,
     249,
     314,
     352,
     361,
     362,
     413,
     420,
     434,
     443,
     447,
     467,
     484,
     485
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Hamming distance",
   "serbian": "Hamingovo rastojanje",
   "slug": "hamingovo-rastojanje",
   "summary": "Na koliko mesta se razlikuju dva zapisa iste dužine. Za brojeve je to XOR, pa broj jedinica.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binary representation",
    "Bit manipulation",
    "Bitmask",
    "Clearing the lowest set bit",
    "Edit distance",
    "Parity",
    "trailing_zeros and count_ones",
    "XOR"
   ],
   "problems": {
    "topics": [
     461,
     477
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Hasher and BuildHasherDefault",
   "slug": "hasher-i-buildhasherdefault",
   "summary": "Sopstvena heš funkcija za HashMap i HashSet. Brža od podrazumevane za kratke ključeve, ali bez zaštite od napada.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bidirectional BFS",
    "Bit shifts",
    "HashMap",
    "HashSet",
    "Hash table"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     127,
     149,
     217,
     219,
     220,
     353,
     437,
     454
    ]
   }
  },
  {
   "title": "HashMap",
   "slug": "hashmap",
   "summary": "Heš tabela iz standardne biblioteke Rusta: upis i pretraga po ključu u proseku O(1).",
   "groups": [
    "structures"
   ],
   "related": [
    "Complement lookup",
    "Counting",
    "entry",
    "HashSet",
    "Hash table",
    "if let",
    "into_values",
    "Inverted index",
    "or_default",
    "Sliding window",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     1,
     3,
     13,
     18,
     30,
     49,
     52,
     105,
     106,
     126,
     127,
     128,
     133,
     137,
     138,
     146,
     149,
     159,
     166,
     167,
     169,
     170,
     187,
     192,
     208,
     212,
     219,
     220,
     228,
     229,
     236,
     242,
     244,
     249,
     288,
     289,
     290,
     291,
     294,
     325,
     336,
     337,
     347,
     350,
     359,
     380,
     381,
     397,
     398,
     399,
     403,
     425,
     432,
     437,
     446,
     447,
     454,
     460,
     489,
     494,
     496
    ],
    "rust": []
   }
  },
  {
   "title": "HashSet",
   "slug": "hashset",
   "summary": "Skup bez ponavljanja, koji u proseku u O(1) odgovara na pitanje „da li je ovo već viđeno?“.",
   "groups": [
    "structures"
   ],
   "related": [
    "Bitmask",
    "Direct addressing",
    "HashMap",
    "Hash table",
    "Set intersection",
    "Skipping duplicates",
    "Sliding window"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     3,
     15,
     18,
     36,
     39,
     40,
     47,
     90,
     127,
     128,
     136,
     139,
     140,
     141,
     142,
     160,
     202,
     217,
     219,
     236,
     260,
     266,
     288,
     289,
     291,
     301,
     349,
     353,
     355,
     356,
     359,
     365,
     380,
     381,
     403,
     409,
     420,
     421,
     433,
     448,
     467,
     472,
     488,
     489,
     491,
     495,
     500
    ],
    "rust": []
   }
  },
  {
   "title": "Hash table",
   "serbian": "Heš tabela",
   "slug": "hes-tabela",
   "summary": "Struktura koja na pitanje „gde je ovaj ključ?“ odgovara skoro odmah, bez obzira na broj elemenata.",
   "groups": [
    "topics",
    "techniques",
    "structures"
   ],
   "related": [
    "Array",
    "Complement lookup",
    "Counting",
    "Direct addressing",
    "HashMap",
    "HashSet",
    "Rolling hash",
    "Trie"
   ],
   "problems": {
    "topics": [
     1,
     3,
     15,
     18,
     30,
     36,
     41,
     49,
     76,
     128,
     146,
     149,
     159,
     166,
     169,
     170,
     187,
     202,
     217,
     219,
     220,
     242,
     244,
     249,
     288,
     290,
     291,
     299,
     336,
     340,
     347,
     349,
     350,
     353,
     355,
     356,
     358,
     359,
     380,
     381,
     383,
     387,
     389,
     398,
     432,
     433,
     437,
     438,
     442,
     447,
     448,
     451,
     454,
     460,
     496,
     500
    ],
    "techniques": [
     187,
     202,
     208,
     212,
     217,
     219,
     228,
     242,
     260,
     266,
     288,
     289,
     290,
     291,
     347,
     349,
     350,
     353,
     356,
     359,
     380,
     381,
     398,
     409,
     421,
     425,
     433,
     437,
     446,
     447,
     467,
     495,
     496,
     500
    ],
    "structures": [
     325
    ],
    "rust": []
   }
  },
  {
   "title": "Heap's algorithm",
   "serbian": "Hipov algoritam",
   "slug": "hipov-algoritam",
   "summary": "Obilazak svih redosleda u kom se svaki sledeći dobija jednom jedinom zamenom, bez vraćanja unazad.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Factorial",
    "In-place modification",
    "Lexicographic order",
    "Permutations",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     46
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Histogram",
   "slug": "histogram",
   "summary": "Red stubova iste širine, jedan do drugog. Zadaci sa njim pitaju šta staje unutar stubova ili između njih.",
   "groups": [
    "topics"
   ],
   "related": [
    "Array",
    "Matrix",
    "Monotonic stack",
    "Nearest smaller element",
    "Prefix maxima",
    "Stack"
   ],
   "problems": {
    "topics": [
     84,
     85
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "i32::MIN and i32::MAX",
   "slug": "min-max",
   "summary": "Najmanja i najveća vrednost tipa, zgodne kao zamena za „manje od svega“ i „veće od svega“.",
   "groups": [
    "rust"
   ],
   "related": [
    "Math",
    "Ordering",
    "saturating_mul",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     4,
     29,
     50,
     53,
     64,
     98,
     111,
     121,
     123,
     124,
     152,
     174,
     188,
     231,
     239,
     255,
     296,
     317,
     333,
     334,
     342,
     361,
     363,
     396,
     407,
     410,
     414,
     435,
     453,
     456,
     475
    ]
   }
  },
  {
   "title": "i64::from",
   "slug": "i64-from",
   "summary": "Pretvaranje manjeg celobrojnog tipa u i64 koje sigurno čuva vrednost, što prevodilac proverava.",
   "groups": [
    "rust"
   ],
   "related": [
    "abs_diff",
    "Array",
    "char::from",
    "f64",
    "Math",
    "sum and product",
    "try_from"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     18,
     69,
     98,
     129,
     155,
     163,
     166,
     171,
     219,
     224,
     227,
     228,
     233,
     263,
     282,
     325,
     327,
     330,
     335,
     346,
     356,
     373,
     391,
     396,
     400,
     413,
     414,
     437,
     440,
     441,
     446,
     453,
     458,
     462,
     480,
     493
    ]
   }
  },
  {
   "title": "if let",
   "slug": "if-let",
   "summary": "Uradi nešto samo ako vrednost ima očekivani oblik, i odmah iz nje izvuci ono što treba.",
   "groups": [
    "rust"
   ],
   "related": [
    "HashMap",
    "is_some_and and is_none_or",
    "let else",
    "match",
    "match guards",
    "? operator",
    "take",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     3,
     10,
     18,
     23,
     41,
     52,
     63,
     91,
     99,
     110,
     113,
     139,
     198,
     212,
     213,
     226,
     243,
     245,
     250,
     256,
     257,
     285,
     330,
     333,
     350,
     352,
     353,
     370,
     377,
     378,
     380,
     381,
     397,
     404,
     418,
     426,
     429,
     430,
     455,
     463,
     466,
     485
    ]
   }
  },
  {
   "title": "impl and methods",
   "serbian": "impl i metode",
   "slug": "impl-i-metode",
   "summary": "Struktura dobija svoje funkcije: konstruktor new i metode koje rade nad self.",
   "groups": [
    "rust"
   ],
   "related": [
    "impl Fn",
    "Lifetimes",
    "LRU cache",
    "Option<Box<T>>"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     146,
     155,
     158,
     170,
     173,
     208,
     211,
     225,
     232,
     244,
     251,
     269,
     281,
     284,
     288,
     295,
     297,
     303,
     304,
     307,
     308,
     341,
     346,
     348,
     352,
     353,
     355,
     359,
     362,
     370,
     379,
     380,
     381,
     382,
     384,
     398,
     407,
     427,
     428,
     431,
     432,
     437,
     449,
     460,
     464,
     473,
     478,
     489,
     490,
     497
    ]
   }
  },
  {
   "title": "impl Fn",
   "slug": "impl-fn",
   "summary": "Parametar koji prima funkciju ili zatvorenje, pa pozivalac zadaje uslov ili postupak.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "Brute force",
    "is_some_and and is_none_or",
    "Recursion",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     98,
     150,
     157,
     158,
     277,
     278,
     302,
     374,
     470
    ]
   }
  },
  {
   "title": "impl Iterator",
   "slug": "impl-iterator",
   "summary": "Sopstveni tip postaje iterator čim dobije next koji vraća Option. Petlja for i svi gotovi adapteri dolaze uz to.",
   "groups": [
    "rust"
   ],
   "related": [
    "chain",
    "enum",
    "flat_map",
    "fold",
    "impl and methods",
    "impl Fn",
    "Lifetimes",
    "? operator",
    "Option<Box<T>>",
    "peekable",
    "scan",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     173,
     213,
     284,
     297,
     331,
     361,
     419,
     449
    ]
   }
  },
  {
   "title": "Inclusion-exclusion",
   "serbian": "Uključivanje i isključivanje",
   "slug": "ukljucivanje-i-iskljucivanje",
   "summary": "Izbroj sve, oduzmi loše, pa ispravi ono što je oduzeto više puta.",
   "groups": [
    "techniques"
   ],
   "related": [
    "2D prefix sums",
    "Binomial coefficients",
    "Bitmask",
    "Combinations",
    "Coordinate compression",
    "Counting",
    "Math"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     63,
     223,
     304,
     363
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Information-theoretic lower bound",
   "serbian": "Donja granica po broju ishoda",
   "slug": "donja-granica-po-ishodima",
   "summary": "Ako mogućih odgovora ima n, a ispitivanje može da se završi na najviše m načina, mora da važi m ≥ n. Iz toga se dobija najmanji broj provera, poređenja ili merenja, pre nego što postoji ijedan postupak.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Binary search",
    "Digit by digit",
    "Math",
    "Minimax",
    "Pigeonhole principle",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     458
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "In-place modification",
   "serbian": "Izmena u mestu",
   "slug": "izmena-u-mestu",
   "summary": "Rezultat se upisuje preko ulaza, pa dodatna memorija skoro da nije potrebna.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cyclic sort",
    "get_or_insert_with",
    "Linked list",
    "Matrix transpose",
    "&mut Option",
    "Read and write pointers",
    "Sign as a marker",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     2,
     19,
     20,
     21,
     23,
     24,
     25,
     26,
     27,
     31,
     46,
     47,
     48,
     57,
     61,
     64,
     66,
     67,
     71,
     73,
     75,
     77,
     79,
     80,
     82,
     83,
     86,
     88,
     92,
     99,
     114,
     116,
     117,
     119,
     120,
     125,
     130,
     138,
     143,
     151,
     156,
     186,
     189,
     203,
     206,
     212,
     215,
     226,
     234,
     255,
     256,
     268,
     280,
     283,
     289,
     324,
     328,
     344,
     345,
     369,
     370,
     402,
     415,
     419,
     426,
     430,
     442,
     443,
     445,
     448,
     450,
     456,
     457,
     484
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Insertion sort",
   "serbian": "Sortiranje umetanjem",
   "slug": "sortiranje-umetanjem",
   "summary": "Uzimaj elemente jedan po jedan i svaki umetni na pravo mesto u već uređen deo.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Linked list",
    "Merge sort",
    "partition_point",
    "Sorting",
    "Vec::insert"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     147,
     295,
     406
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Interleaved copies",
   "serbian": "Preplitanje kopija",
   "slug": "preplitanje-kopija",
   "summary": "Kopija svakog čvora stane odmah iza originala u istoj listi, pa „kopija od X“ postaje X.next; na kraju se dve liste razdvoje, bez dodatne memorije.",
   "groups": [
    "techniques"
   ],
   "related": [
    "In-place modification",
    "Linked list",
    "Old-to-new map",
    "Rc and RefCell",
    "Weak"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     138
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Interleaving",
   "serbian": "Preplitanje",
   "slug": "preplitanje",
   "summary": "Dva niza se pomešaju u jedan, a svaki zadrži svoj redosled. Broj načina je binomni koeficijent, a svaki način je put kroz mrežu.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binomial coefficients",
    "Dynamic programming",
    "Grid traversal",
    "Merging sorted arrays",
    "Rolling array",
    "Round robin",
    "Strings",
    "zip"
   ],
   "problems": {
    "topics": [
     97,
     143,
     281,
     321
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Interpolation search",
   "serbian": "Interpolaciona pretraga",
   "slug": "interpolaciona-pretraga",
   "summary": "Umesto sredine se gleda mesto procenjeno iz vrednosti, kao kad se u imeniku V traži pri kraju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Binary search",
    "Branchless search",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     35
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Interval DP",
   "serbian": "Dinamičko programiranje po intervalima",
   "slug": "dp-po-intervalima",
   "summary": "Odgovor za ceo niz se sastavlja iz odgovora za njegove uzastopne delove, od najkraćih ka najdužim.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bitmask",
    "Catalan numbers",
    "Divide and conquer",
    "Dynamic programming",
    "Matrix",
    "Memoization",
    "Minimax",
    "Palindrome",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     87,
     95,
     241,
     312,
     375,
     471,
     486,
     488
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Intervals",
   "serbian": "Intervali",
   "slug": "intervali",
   "summary": "Delovi ose zadati početkom i krajem. Skoro svaki zadatak sa njima počinje pitanjem da li se dva dodiruju i kojim ih redom gledati.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binary search",
    "Greedy",
    "Interval scheduling",
    "last_mut",
    "partition_point",
    "Sorting",
    "sort_unstable_by_key",
    "splice",
    "Sweep line"
   ],
   "problems": {
    "topics": [
     56,
     57,
     163,
     218,
     223,
     228,
     252,
     253,
     335,
     352,
     391,
     435,
     436,
     452,
     495
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Interval scheduling",
   "serbian": "Raspoređivanje intervala",
   "slug": "rasporedjivanje-intervala",
   "summary": "Od mnogo termina koji se preklapaju izabrati što više onih koji mogu zajedno. Uvek se uzima onaj koji se prvi završava.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dynamic programming",
    "Greedy",
    "Intervals",
    "partition_point",
    "Sorting",
    "Sweep line"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     435,
     452
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "into_iter",
   "slug": "into-iter",
   "summary": "Pretvara zbirku u iterator koji predaje same elemente u vlasništvo, a ne reference na njih.",
   "groups": [
    "rust"
   ],
   "related": [
    "clone",
    "Drop",
    "enumerate",
    "flat_map",
    "impl Iterator",
    "into_values",
    "Vec",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     251,
     281,
     337,
     341,
     384,
     498
    ]
   }
  },
  {
   "title": "into_values",
   "slug": "into-values",
   "summary": "Potroši mapu i preda njene vrednosti u vlasništvo, bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "clone",
    "entry",
    "HashMap",
    "or_default",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     49,
     228,
     249,
     314
    ]
   }
  },
  {
   "title": "Inverse transform sampling",
   "serbian": "Uzorkovanje preko inverzne raspodele",
   "slug": "inverzna-raspodela",
   "summary": "Ravnomeran broj od 0 do 1 se čita kao „koliki deo celine je ispred“, pa se nađe vrednost na tom mestu. Tako se iz jednog generatora dobija slučajan izbor bilo kog oblika.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Alias method",
    "f64",
    "Math",
    "partition_point",
    "Prefix sums",
    "Random numbers",
    "Rejection sampling",
    "Reservoir sampling"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     478,
     497
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Inversions",
   "serbian": "Inverzije",
   "slug": "inverzije",
   "summary": "Parovi koji stoje pogrešnim redom, veći ispred manjeg. Njihov broj meri koliko je niz daleko od uređenog i koliko se dva redosleda ne slažu.",
   "groups": [
    "topics"
   ],
   "related": [
    "Coordinate compression",
    "Fenwick tree",
    "Insertion sort",
    "Merge sort",
    "Permutations",
    "Ranking",
    "Sorting"
   ],
   "problems": {
    "topics": [
     315,
     327,
     493
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Inverted index",
   "serbian": "Invertovani indeks",
   "slug": "invertovani-indeks",
   "summary": "Za svaku vrednost unapred zapisan spisak mesta na kojima stoji, pa upit ne čita ceo ulaz.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "Exponential search",
    "HashMap",
    "Hash table",
    "Merging sorted arrays",
    "or_default",
    "Subsequence and subarray",
    "Trie",
    "Two pointers",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     244,
     392,
     398
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "IpAddr",
   "slug": "ipaddr",
   "summary": "Tipovi iz std::net za IPv4 i IPv6 adrese; čitaju tekst kroz parse, čuvaju adresu kao broj i ispisuju je u dogovorenom obliku.",
   "groups": [
    "rust"
   ],
   "related": [
    "enum",
    "from_be_bytes and to_be_bytes",
    "match",
    "parse",
    "split",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     468
    ]
   }
  },
  {
   "title": "is_ascii_alphanumeric",
   "slug": "is-ascii-alphanumeric",
   "summary": "Da li je bajt ili znak englesko slovo ili cifra; i srodne provere is_ascii_digit, is_ascii_alphabetic, is_ascii_punctuation.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "Direct addressing",
    "Strings",
    "to_ascii_lowercase and eq_ignore_ascii_case"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     125,
     420,
     468
    ]
   }
  },
  {
   "title": "is_some_and and is_none_or",
   "slug": "is-some-and-i-is-none-or",
   "summary": "Uslov nad vrednošću u Option, bez vađenja: „postoji i važi“ ili „ne postoji ili važi“.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "checked_add_signed",
    "i32::MIN and i32::MAX",
    "if let",
    "let else",
    "matches!",
    "match guards",
    "? operator",
    "partition_point",
    "take_if"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     74,
     76,
     82,
     83,
     98,
     106,
     112,
     130,
     139,
     143,
     147,
     208,
     218,
     219,
     220,
     227,
     239,
     240,
     252,
     253,
     291,
     300,
     306,
     321,
     329,
     351,
     353,
     362,
     368,
     369,
     375,
     391,
     403,
     436,
     449,
     480,
     499
    ]
   }
  },
  {
   "title": "Iterative deepening",
   "serbian": "Iterativno produbljivanje",
   "slug": "iterativno-produbljivanje",
   "summary": "Pretraga u dubinu sa granicom dužine koja raste 1, 2, 3… Nalazi najkraći put kao pretraga u širinu, a pamti samo jedan put.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Breadth-first search",
    "Depth-first search",
    "Graph",
    "Pruning",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     126,
     330,
     488
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "join and concat",
   "slug": "join-i-concat",
   "summary": "Spajaju spisak tekstova ili nizova u jedan. join između delova stavlja razdvajač, a concat ništa.",
   "groups": [
    "rust"
   ],
   "related": [
    "chain",
    "format!",
    "push and pop",
    "repeat",
    "split",
    "String",
    "Text wrapping",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     68,
     71,
     93,
     113,
     140,
     151,
     179,
     251,
     257,
     271,
     273,
     301,
     378,
     388,
     418,
     482
    ]
   }
  },
  {
   "title": "Josephus problem",
   "serbian": "Josifov problem",
   "slug": "josifov-problem",
   "summary": "n ljudi stoji u krugu i svaki k-ti ispada, dok ne ostane jedan. Njegovo mesto se računa bez izvođenja igre.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binary representation",
    "Modular arithmetic",
    "Queue",
    "Recursion",
    "rotate_left and rotate_right",
    "Round robin",
    "Simulation",
    "Symmetry"
   ],
   "problems": {
    "topics": [
     390
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Kadane's algorithm",
   "serbian": "Kadaneov algoritam",
   "slug": "kadaneov-algoritam",
   "summary": "Najveći zbir neprekidnog dela niza u jednom prolazu: za svako mesto se pamti samo najbolji zbir koji se tu završava.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Divide and conquer",
    "Dynamic programming",
    "fold",
    "Forward and backward passes",
    "Greedy",
    "Prefix sums",
    "Sliding window",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     53,
     121,
     152,
     363
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Kahn's algorithm",
   "serbian": "Kanov algoritam",
   "slug": "kanov-algoritam",
   "summary": "Za svaku stavku se broji koliko ih još čeka. Na red ide ko padne na nulu, i time smanjuje broj onima iza sebe.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Graph",
    "Leaf peeling",
    "Queue",
    "Repeated passes",
    "Three-color DFS",
    "Topological sort",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     207,
     210,
     269,
     329,
     366,
     444
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Karatsuba algorithm",
   "serbian": "Karacubin algoritam",
   "slug": "karacubin-algoritam",
   "summary": "Množi dugačke brojeve sa tri manja množenja umesto četiri, pa je brži od školskog postupka.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Divide and conquer",
    "Long multiplication",
    "Math",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     43
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Knapsack",
   "serbian": "Problem ranca",
   "slug": "problem-ranca",
   "summary": "Od predmeta sa zadatom težinom treba popuniti ranac. Tabela po popunjenosti zamenjuje isprobavanje svih izbora, a smer petlje određuje da li se predmet troši.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Bit shifts",
    "Combinations",
    "Dynamic programming",
    "Lagrange's four-square theorem",
    "Pruning"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     39,
     40,
     216,
     279,
     322,
     330,
     416,
     474,
     494
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Knuth-Morris-Pratt",
   "serbian": "Knut-Moris-Pratov algoritam",
   "slug": "kmp",
   "summary": "Traži reč u tekstu bez vraćanja unazad, jer unapred zna kako se reč preklapa sama sa sobom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Finite automaton",
    "Palindrome",
    "Rolling hash",
    "Shift-And",
    "str::find",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     28,
     214,
     459,
     471
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Lagrange's four-square theorem",
   "serbian": "Lagranžova teorema o četiri kvadrata",
   "slug": "cetiri-kvadrata",
   "summary": "Svaki prirodan broj je zbir najviše četiri kvadrata, a tri nisu dovoljna samo za brojeve oblika 4ᵃ · (8b + 7).",
   "groups": [
    "techniques"
   ],
   "related": [
    "Greedy",
    "Iterative deepening",
    "Knapsack",
    "Legendre's formula",
    "Math",
    "Modular arithmetic",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     279
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Lagrangian relaxation",
   "serbian": "Kazna umesto ograničenja",
   "slug": "kazna-umesto-ogranicenja",
   "summary": "Uslov „najviše k komada“ se skine, a svaki komad se naplati; polovljenjem se nađe cena pri kojoj ih ostane baš toliko.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Dynamic programming",
    "Greedy",
    "Quickselect",
    "Rolling array",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     188
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "last_mut",
   "slug": "last-mut",
   "summary": "Vraća poslednji element niza tako da sme da se menja, ili None ako je niz prazan.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "Grouping consecutive runs",
    "Intervals",
    "match guards",
    "&mut Option",
    "push and pop",
    "Slice",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     56,
     57,
     249,
     321,
     339,
     352,
     431,
     495
    ]
   }
  },
  {
   "title": "Lazy deletion",
   "serbian": "Lenjo brisanje",
   "slug": "lenjo-brisanje",
   "summary": "Zastareo zapis se ne briše odmah iz sredine, nego se prepozna i baci tek kad dođe na red.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Dijkstra's algorithm",
    "HashMap",
    "LRU cache",
    "retain",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     146,
     218,
     239,
     480
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Lazy evaluation",
   "serbian": "Lenjo izračunavanje",
   "slug": "lenjo-izracunavanje",
   "summary": "Vrednost se računa tek kad je neko zatraži, pa se posao za ono što niko ne uzme nikad ne uradi.",
   "groups": [
    "techniques"
   ],
   "related": [
    "flat_map",
    "get_or_insert_with",
    "impl Iterator",
    "Lazy deletion",
    "Memoization",
    "peekable",
    "scan",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     341,
     481
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "leading_zeros and ilog2",
   "slug": "leading-zeros-i-ilog2",
   "summary": "Koliko binarnih cifara ima broj i gde mu je najviši bit, obično jednom instrukcijom.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bit manipulation",
    "Bit shifts",
    "Fast exponentiation",
    "Matrix exponentiation",
    "Newton's method",
    "trailing_zeros and count_ones",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     69,
     70,
     109,
     201,
     233,
     264,
     276,
     287,
     312,
     326,
     345,
     367,
     390,
     393,
     397,
     400,
     405,
     421,
     440,
     441,
     476,
     483
    ]
   }
  },
  {
   "title": "Leaf peeling",
   "serbian": "Skidanje listova",
   "slug": "skidanje-listova",
   "summary": "Iz neusmerenog grafa se skida čvor po čvor koji ima samo jednu vezu. Stablo tako nestane celo, a ono što ostane sadrži krug.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bottom-up tree recursion",
    "Depth-first search",
    "Graph",
    "Kahn's algorithm",
    "Rerooting",
    "Topological sort",
    "Tree center",
    "Union-Find",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     261,
     310,
     366
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Legendre's formula",
   "serbian": "Ležandrova formula",
   "slug": "legendrova-formula",
   "summary": "Koliko puta prost broj p deli n!, kao zbir n/p + n/p² + n/p³ + ..., bez računanja samog n!.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binomial coefficients",
    "Digit by digit",
    "Factorial",
    "Lagrange's four-square theorem",
    "Math",
    "Sieve",
    "trailing_zeros and count_ones"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     172
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Length alignment",
   "serbian": "Izjednačavanje dužina",
   "slug": "izjednacavanje-duzina",
   "summary": "Dva puta različite dužine koji se negde spajaju svode se na puteve jednake dužine, pa dva pokazivača do spoja stižu u istom koraku.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "HashSet",
    "Linked list",
    "Slow and fast pointers",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     160,
     445
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Length prefix",
   "serbian": "Dužina ispred podatka",
   "slug": "prefiks-duzine",
   "summary": "Ispred podatka piše koliko je dug, pa se njegov kraj zna pre čitanja, a sadržaj sme da bude bilo šta.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Chunked reading",
    "Escaping",
    "from_be_bytes and to_be_bytes",
    "Recursive descent parsing",
    "split_at",
    "String",
    "Strings",
    "UTF-8"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     271,
     393,
     428
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "let else",
   "slug": "let-else",
   "summary": "Izvadi vrednost iz obrasca ili odmah napusti funkciju. Glavni tok ostaje bez uvlačenja.",
   "groups": [
    "rust"
   ],
   "related": [
    "if let",
    "is_some_and and is_none_or",
    "match guards",
    "? operator",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     19,
     24,
     30,
     32,
     34,
     37,
     38,
     41,
     42,
     44,
     46,
     47,
     56,
     61,
     73,
     76,
     77,
     79,
     80,
     81,
     92,
     94,
     97,
     98,
     100,
     101,
     102,
     104,
     107,
     110,
     111,
     112,
     114,
     115,
     116,
     120,
     122,
     124,
     126,
     127,
     128,
     129,
     141,
     142,
     143,
     144,
     145,
     146,
     155,
     156,
     170,
     199,
     203,
     206,
     211,
     212,
     213,
     222,
     229,
     230,
     234,
     250,
     255,
     256,
     267,
     269,
     270,
     272,
     289,
     290,
     291,
     297,
     298,
     300,
     301,
     306,
     309,
     314,
     315,
     316,
     320,
     321,
     324,
     328,
     333,
     337,
     355,
     358,
     359,
     366,
     368,
     369,
     373,
     377,
     379,
     380,
     381,
     385,
     387,
     392,
     393,
     399,
     404,
     411,
     416,
     420,
     425,
     426,
     428,
     429,
     430,
     432,
     433,
     434,
     435,
     436,
     445,
     449,
     450,
     460,
     463,
     465,
     469,
     473,
     484,
     489,
     491,
     494,
     497,
     499
    ]
   }
  },
  {
   "title": "Level-order traversal",
   "serbian": "Obilazak po nivoima",
   "slug": "obilazak-po-nivoima",
   "summary": "Prvo koren, pa sva njegova deca, pa sva njihova. Ceo nivo se obradi pre nego što se siđe na sledeći.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary tree",
    "Breadth-first search",
    "Depth-first search",
    "Grouping consecutive runs",
    "mem::swap",
    "N-ary tree",
    "Tree traversal",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     101,
     102,
     103,
     104,
     107,
     110,
     111,
     116,
     117,
     124,
     199,
     250,
     297,
     314,
     329,
     339,
     364,
     366,
     428,
     429,
     431
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Lexicographic order",
   "serbian": "Leksikografski poredak",
   "slug": "leksikografski-poredak",
   "summary": "Poređenje nizova kao reči u rečniku: odlučuje prvo mesto na kom se razlikuju.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Factorial number system",
    "Ordering",
    "Permutations",
    "Slice",
    "Sorting",
    "Strings"
   ],
   "problems": {
    "topics": [
     31,
     47,
     60,
     77,
     165,
     179,
     269,
     316,
     321,
     332,
     386,
     402,
     440,
     484,
     499
    ],
    "techniques": [
     267,
     386,
     440,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "LFU cache",
   "serbian": "LFU keš",
   "slug": "lfu-kes",
   "summary": "Ograničena ostava koja, kad se napuni, izbacuje ono što je najmanje puta korišćeno.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "BTreeSet",
    "Counting",
    "Direct addressing",
    "Doubly linked list",
    "Dummy head node",
    "HashMap",
    "LRU cache",
    "Swapping to the block edge"
   ],
   "problems": {
    "topics": [
     460
    ],
    "techniques": [],
    "structures": [
     460
    ],
    "rust": []
   }
  },
  {
   "title": "Lifetimes",
   "serbian": "Životni vek",
   "slug": "zivotni-vek",
   "summary": "Oznaka 'a kaže kompajleru koje reference zavise od istih podataka, pa nijedna ne nadživi ono na šta pokazuje.",
   "groups": [
    "rust"
   ],
   "related": [
    "mem::swap",
    "&mut Option",
    "Slice",
    "String"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     4,
     42,
     87,
     93,
     97,
     109,
     115,
     131,
     140,
     234,
     291,
     321,
     331,
     332,
     425
    ]
   }
  },
  {
   "title": "Linked list",
   "serbian": "Povezana lista",
   "slug": "povezana-lista",
   "summary": "Niz čvorova u kom svaki zna samo za sledećeg, pa se lista čita isključivo redom.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Appending to a list tail",
    "Dummy head node",
    "In-place modification",
    "Merging sorted arrays",
    "&mut Option",
    "Option<Box<T>>",
    "Recursion",
    "Reversing a linked list",
    "Slow and fast pointers",
    "Stable partition"
   ],
   "problems": {
    "topics": [
     2,
     19,
     21,
     23,
     24,
     25,
     61,
     82,
     83,
     86,
     92,
     109,
     114,
     116,
     117,
     138,
     141,
     142,
     143,
     147,
     148,
     160,
     203,
     206,
     234,
     237,
     328,
     369,
     379,
     382,
     426,
     430,
     432,
     445,
     460
    ],
    "techniques": [],
    "structures": [
     2,
     19,
     21,
     23,
     24,
     25,
     61,
     82,
     83,
     86,
     92,
     109,
     114,
     116,
     117,
     138,
     141,
     142,
     143,
     146,
     147,
     148,
     160,
     203,
     206,
     234,
     237,
     328,
     369,
     379,
     382,
     445
    ],
    "rust": []
   }
  },
  {
   "title": "Long division",
   "serbian": "Deljenje na papiru",
   "slug": "deljenje-na-papiru",
   "summary": "Školsko deljenje cifru po cifru: ostatak puta 10 daje sledeću cifru i novi ostatak, a ponovljen ostatak znači period.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Carry propagation",
    "Cycle and stride",
    "Digit by digit",
    "Greatest common divisor",
    "Hash table",
    "Long multiplication",
    "Math",
    "Slow and fast pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     166
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Longest increasing subsequence",
   "serbian": "Najduži rastući podniz",
   "slug": "najduzi-rastuci-podniz",
   "summary": "Najviše članova koji mogu da ostanu u nizu tako da svaki bude veći od prethodnog. Sa nizom repova i binarnom pretragom rešava se u O(n log n).",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Dynamic programming",
    "Greedy",
    "Pareto front",
    "partition_point",
    "Sorting",
    "Subsequence and subarray"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     300,
     334,
     354
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Long multiplication",
   "serbian": "Množenje na papiru",
   "slug": "mnozenje-na-papiru",
   "summary": "Školski postupak za brojeve koji ne staju ni u jedan tip: svaka cifra sa svakom, pa sabiranje po mestima.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Carry propagation",
    "chunks",
    "Digit by digit",
    "Karatsuba algorithm",
    "Long division",
    "Math",
    "Simulation"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     43,
     172
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Loop labels",
   "serbian": "Oznaka petlje",
   "slug": "oznaka-petlje",
   "summary": "Ime spoljne petlje, da bi break ili continue iz unutrašnje petlje delovali na nju.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "Brute force",
    "let else",
    "position",
    "Simulation"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     134
    ]
   }
  },
  {
   "title": "LRU cache",
   "serbian": "LRU keš",
   "slug": "lru-kes",
   "summary": "Ograničena ostava koja, kad se napuni, izbacuje ono što najduže nije korišćeno.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Balanced tree",
    "Dummy head node",
    "HashMap",
    "Hash table",
    "impl and methods",
    "Lazy deletion",
    "LFU cache",
    "Linked list",
    "VecDeque"
   ],
   "problems": {
    "topics": [
     146
    ],
    "techniques": [],
    "structures": [
     146
    ],
    "rust": []
   }
  },
  {
   "title": "Manacher's algorithm",
   "serbian": "Manacherov algoritam",
   "slug": "manacherov-algoritam",
   "summary": "Nalazi najduži palindrom oko svake sredine u linearnom vremenu, jer desnu stranu čita iz ogledala.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dynamic programming",
    "Expand around center",
    "Palindrome",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     5,
     214,
     336
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "match",
   "slug": "match",
   "summary": "Poredi vrednost sa spiskom oblika i izvršava prvu granu koja odgovara. Svi slučajevi moraju biti pokriveni.",
   "groups": [
    "rust"
   ],
   "related": [
    "enum",
    "if let",
    "matches!",
    "match guards",
    "Ordering",
    "Slice patterns"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     12,
     21,
     32,
     33,
     35,
     49,
     64,
     65,
     66,
     71,
     72,
     75,
     76,
     84,
     91,
     93,
     100,
     101,
     111,
     117,
     122,
     135,
     150,
     167,
     198,
     208,
     211,
     213,
     215,
     218,
     222,
     224,
     225,
     227,
     233,
     235,
     236,
     241,
     242,
     246,
     247,
     279,
     284,
     288,
     298,
     317,
     331,
     335,
     339,
     341,
     349,
     353,
     361,
     364,
     367,
     374,
     383,
     385,
     388,
     393,
     394,
     399,
     410,
     412,
     428,
     434,
     439,
     450,
     465,
     468,
     472,
     475,
     486,
     488,
     489,
     496,
     499
    ]
   }
  },
  {
   "title": "matches!",
   "slug": "matches",
   "summary": "Pita da li vrednost odgovara obrascu i vraća true ili false, bez pisanja celog match.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "enum",
    "if let",
    "match",
    "match guards"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     65,
     142,
     150,
     160,
     227,
     385
    ]
   }
  },
  {
   "title": "match guards",
   "serbian": "match sa uslovom",
   "slug": "match-sa-uslovom",
   "summary": "Grana u match koja važi samo ako je, pored oblika, ispunjen i dodatni uslov.",
   "groups": [
    "rust"
   ],
   "related": [
    "HashMap",
    "if let",
    "last_mut",
    "match",
    "Ordering"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     7,
     56,
     57,
     67,
     71,
     72,
     94,
     104,
     112,
     129,
     141,
     144,
     145,
     160,
     161,
     242,
     249,
     269,
     270,
     290,
     295,
     301,
     321,
     332,
     352,
     362,
     385,
     399,
     404,
     415,
     431,
     445,
     452,
     455,
     495
    ]
   }
  },
  {
   "title": "Math",
   "serbian": "Matematika",
   "slug": "matematika",
   "summary": "Zadaci u kojima se rešenje zasniva na osobinama brojeva, a ne na strukturi podataka.",
   "groups": [
    "topics"
   ],
   "related": [
    "abs_diff",
    "Bit manipulation",
    "Carry propagation",
    "Catalan numbers",
    "Digit by digit",
    "Doubling",
    "f64",
    "Fast exponentiation",
    "Fibonacci numbers",
    "i64::from",
    "Long multiplication",
    "Newton's method",
    "Quadratic equation",
    "Recursion"
   ],
   "problems": {
    "topics": [
     2,
     7,
     8,
     9,
     12,
     13,
     29,
     43,
     48,
     50,
     59,
     60,
     62,
     66,
     67,
     69,
     70,
     89,
     96,
     118,
     119,
     149,
     150,
     166,
     168,
     171,
     172,
     189,
     202,
     204,
     223,
     224,
     227,
     231,
     233,
     248,
     254,
     258,
     263,
     264,
     268,
     273,
     276,
     279,
     282,
     292,
     306,
     313,
     319,
     326,
     330,
     335,
     342,
     343,
     356,
     357,
     360,
     365,
     367,
     368,
     369,
     371,
     372,
     375,
     382,
     384,
     390,
     391,
     396,
     398,
     399,
     400,
     405,
     412,
     415,
     423,
     440,
     441,
     445,
     447,
     453,
     458,
     462,
     469,
     470,
     478,
     479,
     483,
     492,
     497
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Matrix",
   "serbian": "Matrica",
   "slug": "matrica",
   "summary": "Tabela sa redovima i kolonama. U Rustu obično niz redova ili jedan dugačak niz.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Array",
    "Depth-first search",
    "Diagonal traversal",
    "First row and column as markers",
    "Grid traversal",
    "Histogram",
    "Interval DP",
    "Matrix transpose",
    "Sparse matrix",
    "Spiral traversal",
    "Staircase search",
    "Vec"
   ],
   "problems": {
    "topics": [
     200,
     221,
     240,
     286,
     289,
     296,
     302,
     304,
     305,
     308,
     311,
     317,
     329,
     348,
     353,
     361,
     363,
     378,
     407,
     417,
     419,
     427,
     463,
     490,
     498,
     499
    ],
    "techniques": [],
    "structures": [
     5,
     6,
     10,
     36,
     37,
     48,
     51,
     54,
     59,
     62,
     63,
     64,
     70,
     72,
     73,
     74,
     79,
     85,
     97,
     115,
     120,
     130,
     131,
     132,
     174,
     194,
     200,
     212,
     216,
     221,
     240,
     256,
     265,
     276,
     277,
     286,
     289,
     296,
     302,
     304,
     305,
     308,
     311,
     312,
     317,
     348,
     361,
     363,
     375,
     378,
     392,
     399,
     403,
     407,
     417,
     419,
     422,
     427,
     446,
     463,
     470,
     471,
     474,
     486,
     490,
     498,
     499
    ],
    "rust": []
   }
  },
  {
   "title": "Matrix exponentiation",
   "serbian": "Stepenovanje matrice",
   "slug": "stepenovanje-matrice",
   "summary": "Mnogo jednakih koraka se zapiše kao stepen jedne male matrice, a on se izračuna u O(log n) množenja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Doubling",
    "Dynamic programming",
    "Fast exponentiation",
    "Fibonacci numbers",
    "leading_zeros and ilog2",
    "Matrix"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     70,
     276
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Matrix transpose",
   "serbian": "Transponovanje matrice",
   "slug": "transponovanje",
   "summary": "Redovi postaju kolone. Zajedno sa obrtanjem redosleda daje svako okretanje tabele.",
   "groups": [
    "techniques"
   ],
   "related": [
    "In-place modification",
    "Matrix",
    "mem::swap",
    "Spiral traversal",
    "split_at_mut",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     48,
     54,
     59,
     194,
     363,
     422
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "max_by_key",
   "slug": "max-by-key",
   "summary": "Nalazi element kod kog je izračunati ključ najveći, i vraća sam element, a ne ključ.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "Ordering",
    "Prefix maxima",
    "Reverse",
    "rposition",
    "sort_unstable_by_key"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     42,
     162,
     358,
     368,
     432,
     455,
     460
    ]
   }
  },
  {
   "title": "Median",
   "serbian": "Medijana",
   "slug": "medijana",
   "summary": "Srednji broj po veličini. Daje najmanji zbir udaljenosti do svih ostalih, i ne pomera se zbog jednog dalekog podatka.",
   "groups": [
    "topics"
   ],
   "related": [
    "Counting",
    "f64",
    "Intervals",
    "Math",
    "Prefix sums",
    "Quickselect",
    "Sorting",
    "Two heaps"
   ],
   "problems": {
    "topics": [
     295,
     296,
     324,
     462,
     480
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Meet in the middle",
   "serbian": "Susret na sredini",
   "slug": "susret-na-sredini",
   "summary": "Podeli izbore na dva dela, nabroji svaki posebno, pa spoji parove koji zajedno daju traženo. Od 2ⁿ mogućnosti ostane oko 2^(n/2).",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Bidirectional BFS",
    "Binary search",
    "Brute force",
    "Complement lookup",
    "Pruning",
    "Subsets",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     282,
     454
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Memoization",
   "serbian": "Memoizacija",
   "slug": "memoizacija",
   "summary": "Funkcija zapamti odgovor na svako pitanje, pa ga drugi put samo pročita.",
   "groups": [
    "techniques"
   ],
   "related": [
    "DP on trees",
    "Dynamic programming",
    "Fibonacci numbers",
    "Game theory",
    "HashMap",
    "Interval DP",
    "Matrix",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     10,
     52,
     62,
     63,
     70,
     87,
     91,
     97,
     115,
     120,
     131,
     139,
     140,
     198,
     294,
     329,
     337,
     377,
     397,
     403,
     416,
     418,
     464,
     472,
     473,
     488,
     494,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "mem::replace",
   "slug": "mem-replace",
   "summary": "Upisuje novu vrednost kroz referencu i vraća staru, pa na mestu nikad nema praznine.",
   "groups": [
    "rust"
   ],
   "related": [
    "Linked list",
    "mem::swap",
    "mem::take",
    "&mut Option",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     86,
     117,
     148,
     234,
     287,
     295,
     307,
     308,
     336,
     341,
     346,
     379,
     385,
     394,
     442
    ]
   }
  },
  {
   "title": "mem::swap",
   "slug": "mem-swap",
   "summary": "Zameni sadržaj dve promenljive, bez kopiranja podataka na koje pokazuju.",
   "groups": [
    "rust"
   ],
   "related": [
    "Matrix transpose",
    "mem::replace",
    "mem::take",
    "Merging sorted arrays",
    "&mut Option",
    "split_at_mut",
    "swap and reverse",
    "take",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     4,
     10,
     21,
     23,
     38,
     48,
     92,
     99,
     102,
     103,
     107,
     111,
     117,
     126,
     127,
     128,
     161,
     164,
     189,
     199,
     200,
     217,
     221,
     225,
     226,
     265,
     301,
     315,
     344,
     350,
     359,
     410,
     421,
     429,
     433,
     480
    ]
   }
  },
  {
   "title": "mem::take",
   "slug": "mem-take",
   "summary": "Uzima vrednost iz reference u vlasništvo, a na njenom mestu ostavlja praznu.",
   "groups": [
    "rust"
   ],
   "related": [
    "clone",
    "First row and column as markers",
    "mem::replace",
    "mem::swap",
    "split_at_mut",
    "String",
    "take",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     73,
     131,
     174,
     212,
     225,
     271,
     282,
     305,
     385,
     394,
     406,
     431
    ]
   }
  },
  {
   "title": "Merge sort",
   "serbian": "Sortiranje spajanjem",
   "slug": "sortiranje-spajanjem",
   "summary": "Podeli podatke na delove od po jednog elementa, pa spajaj uređene delove u sve duže, dok ne ostane jedan.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Divide and conquer",
    "Insertion sort",
    "Inversions",
    "Linked list",
    "Merging sorted arrays",
    "Recursion",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     148,
     315,
     327,
     363,
     493
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Merging sorted arrays",
   "serbian": "Spajanje sortiranih nizova",
   "slug": "spajanje-sortiranih-nizova",
   "summary": "Od dva uređena niza napravi jedan, tako što se uvek porede samo dva početka.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Appending to a list tail",
    "BinaryHeap",
    "Divide and conquer",
    "Linked list",
    "Sorting",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     21,
     23,
     88,
     148,
     218,
     264,
     313,
     321,
     355,
     360,
     373,
     378
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Minimax",
   "serbian": "Minimaks",
   "slug": "minimaks",
   "summary": "Izbor sa najmanjim najgorim ishodom. Smenjuju se onaj ko bira najmanje i protivnik, ili okolnost, koji uvek odgovara najgorim.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dijkstra's algorithm",
    "Dynamic programming",
    "Game theory",
    "Interval DP",
    "Memoization",
    "Monotonic queue",
    "Pruning",
    "Recursion"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     375,
     407,
     464,
     486
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Minimum remaining values",
   "serbian": "Najmanje mogućnosti prvo",
   "slug": "najmanje-mogucnosti-prvo",
   "summary": "U pretrazi uvek odluči prvo ono za šta je ostalo najmanje izbora; stablo mogućnosti tada ostaje usko, a greške se vide rano.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Algorithm X",
    "Backtracking",
    "Constraint propagation",
    "Greedy",
    "trailing_zeros and count_ones"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     37
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Modular arithmetic",
   "serbian": "Modularna aritmetika",
   "slug": "modularna-aritmetika",
   "summary": "Računanje u krugu: posle poslednje vrednosti opet dolazi prva, pa se umesto broja pamti samo njegov ostatak.",
   "groups": [
    "topics"
   ],
   "related": [
    "Canonical form",
    "Cycle and stride",
    "Digital root",
    "div_euclid",
    "Euler's theorem",
    "Greatest common divisor",
    "Math",
    "Rolling hash",
    "Rotated array",
    "wrapping_add"
   ],
   "problems": {
    "topics": [
     249,
     258,
     292,
     342,
     365,
     367,
     372,
     420,
     457
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Monotonic queue",
   "serbian": "Monotoni red",
   "slug": "monotoni-red",
   "summary": "Red u kom vrednosti stalno opadaju, pa je najveća uvek na čelu. Pre dodavanja novog skinu se sa kraja svi koji nisu veći od njega.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Lazy deletion",
    "Minimax",
    "Monotonic stack",
    "Prefix maxima",
    "Prefix sums",
    "push and pop",
    "Sliding window",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     239,
     375
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Monotonic stack",
   "serbian": "Monotoni stek",
   "slug": "monotoni-stek",
   "summary": "Stek u kom su vrednosti uvek poređane. Za svaki element u jednom prolazu nalazi prvi veći, ili prvi manji, sa strane.",
   "groups": [
    "techniques"
   ],
   "related": [
    "chain",
    "Histogram",
    "Nearest smaller element",
    "Prefix maxima",
    "push and pop",
    "Stack",
    "Two pointers",
    "Vec",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     42,
     84,
     85,
     188,
     255,
     316,
     321,
     402,
     449,
     456,
     496
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Morris traversal",
   "serbian": "Morisov obilazak",
   "slug": "morisov-obilazak",
   "summary": "Obilazak stabla bez rekurzije i bez steka. Put nazad se privremeno upiše u prazne desne veze.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search tree",
    "Binary tree",
    "Drop",
    "In-place modification",
    "Rc and RefCell",
    "Stack",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     94,
     99,
     104,
     112,
     129,
     144,
     145,
     173,
     404
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Multi-source BFS",
   "serbian": "Pretraga u širinu iz više izvora",
   "slug": "pretraga-iz-vise-izvora",
   "summary": "U red se na početku stave svi izvori odjednom, pa svako polje u jednoj pretrazi dobije udaljenost do najbližeg od njih.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Dijkstra's algorithm",
    "Flood fill",
    "Forward and backward passes",
    "Graph",
    "Grid traversal",
    "Topological sort"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     286
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "&mut Option",
   "slug": "mut-option",
   "summary": "Promenljiva referenca na mesto koje može biti prazno. Glavni alat za izmenu povezanih lista.",
   "groups": [
    "rust"
   ],
   "related": [
    "Appending to a list tail",
    "as_mut and as_ref",
    "Dummy head node",
    "get_or_insert_with",
    "mem::replace",
    "Option<Box<T>>",
    "Option::insert",
    "take_if"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     19,
     21,
     23,
     24,
     25,
     61,
     82,
     86,
     92,
     109,
     124,
     143,
     147,
     148,
     203,
     206,
     328,
     366,
     369,
     445
    ]
   }
  },
  {
   "title": "Myers' bit-parallel algorithm",
   "serbian": "Majersov postupak",
   "slug": "majersov-postupak",
   "summary": "Rastojanje izmene računa po 64 polja odjednom: kolona tabele se pamti kao bitovi koji kažu gde raste, a gde opada.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Block-wise addition",
    "Dynamic programming",
    "Edit distance",
    "Shift-And",
    "wrapping_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     72
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "N-ary tree",
   "serbian": "Stablo sa proizvoljnim brojem dece",
   "slug": "stablo-sa-vise-dece",
   "summary": "Čvor drži spisak dece, dug koliko god. Oblik foldera, komentara i JSON-a, koji se može svesti i na binarno stablo.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Binary tree",
    "Bottom-up tree recursion",
    "Length prefix",
    "Level-order traversal",
    "Rc and RefCell",
    "Recursion",
    "Serialization",
    "Stack",
    "Tree traversal",
    "Trie",
    "Vec"
   ],
   "problems": {
    "topics": [
     428,
     429,
     431
    ],
    "techniques": [],
    "structures": [
     428,
     429,
     431
    ],
    "rust": []
   }
  },
  {
   "title": "Nearest smaller element",
   "serbian": "Najbliži manji",
   "slug": "najblizi-manji",
   "summary": "Za svaki element se nađe prvi manji levo i prvi manji desno. Između njih je opseg u kom je baš taj element najmanji.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Divide and conquer",
    "Dynamic programming",
    "Histogram",
    "Monotonic stack",
    "Prefix maxima",
    "rev",
    "Stack"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     84,
     85
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Newton's method",
   "serbian": "Njutnova metoda",
   "slug": "njutnova-metoda",
   "summary": "Pretpostavka se popravlja pomoću nagiba funkcije, pa se broj tačnih cifara u svakom koraku približno udvostruči.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Digit by digit",
    "f64",
    "Interpolation search",
    "leading_zeros and ilog2",
    "Math",
    "Quadratic equation"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     69,
     367,
     441
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Next pointers on a level",
   "serbian": "Veza ka susedu na nivou",
   "slug": "veza-ka-susedu",
   "summary": "Svaki čvor stabla pamti desnog suseda na istom nivou, pa povezan nivo služi kao lista za rad na sledećem.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Appending to a list tail",
    "Binary tree",
    "Dummy head node",
    "In-place modification",
    "Level-order traversal",
    "Linked list",
    "Morris traversal",
    "Rc and RefCell"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     116,
     117
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Node skipping",
   "serbian": "Preskakanje čvora",
   "slug": "preskakanje-cvora",
   "summary": "Čvor se iz povezane liste briše tako što se veza koja u njega ulazi preusmeri na ono iza njega. Kad ta veza nije dostupna, sledeći se useli na njegovo mesto, pa se preskoči sledeći.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dummy head node",
    "Linked list",
    "LRU cache",
    "&mut Option",
    "Option<Box<T>>",
    "Shifting values",
    "take",
    "Union-Find"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     237
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "N-Queens",
   "serbian": "N dama",
   "slug": "n-dama",
   "summary": "Rasporedi n dama na tablu n × n da se nijedne dve ne gledaju. Poznat primer pretrage u kojoj pravila rano odbacuju loše puteve.",
   "groups": [
    "topics"
   ],
   "related": [
    "Algorithm X",
    "Backtracking",
    "Bitmask",
    "Memoization",
    "Minimum remaining values",
    "Permutations",
    "Pruning",
    "Symmetry"
   ],
   "problems": {
    "topics": [
     51,
     52
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "NULL in SQL",
   "serbian": "NULL u SQL-u",
   "slug": "null-u-sql",
   "summary": "NULL znači „vrednost nije poznata“, pa poređenje sa njim nije ni tačno ni netačno, i red tada ćutke ispadne.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "GROUP BY and aggregates",
    "Ranking",
    "Subquery",
    "Table join"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     175,
     176,
     177,
     181,
     183,
     185,
     262
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Old-to-new map",
   "serbian": "Mapa starih na nove",
   "slug": "mapa-starih-na-nove",
   "summary": "Pri kopiranju povezane strukture pamti se koji original je dobio koju kopiju, pa svaki čvor nastaje jednom i krug ne vrti kopiranje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Depth-first search",
    "Direct addressing",
    "Graph",
    "HashMap",
    "Interleaved copies",
    "Rc and RefCell",
    "Weak"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     133,
     138
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "? operator",
   "serbian": "Operator ?",
   "slug": "operator-upitnik",
   "summary": "Izvadi vrednost iz Option ili Result, a ako je nema, odmah vrati None ili grešku iz funkcije.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_add_signed",
    "checked_mul",
    "if let",
    "let else",
    "parse"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     20,
     24,
     44,
     54,
     59,
     82,
     83,
     86,
     95,
     101,
     105,
     106,
     108,
     109,
     110,
     133,
     142,
     160,
     173,
     203,
     208,
     226,
     230,
     235,
     236,
     285,
     297,
     328,
     333,
     341,
     426,
     428,
     431,
     445,
     449,
     450
    ]
   }
  },
  {
   "title": "Option<Box<T>>",
   "slug": "option-box",
   "summary": "Veza ka nečemu što možda postoji i ima tačno jednog vlasnika. Osnova lista i stabala u Rustu.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "Linked list",
    "&mut Option",
    "Recursion",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     19,
     21,
     23,
     24,
     25,
     61,
     82,
     83,
     86,
     92,
     109,
     143,
     203,
     206,
     208,
     230,
     234,
     237,
     328,
     369,
     382,
     427,
     445
    ]
   }
  },
  {
   "title": "Option::insert",
   "slug": "option-insert",
   "summary": "Upiši vrednost u Option i odmah dobij promenljivu referencu na nju.",
   "groups": [
    "rust"
   ],
   "related": [
    "Appending to a list tail",
    "Dummy head node",
    "get_or_insert_with",
    "&mut Option"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     21,
     23,
     24,
     25,
     82,
     86,
     92,
     143,
     147,
     148,
     203,
     206,
     328
    ]
   }
  },
  {
   "title": "Option::replace",
   "slug": "option-replace",
   "summary": "Upiše novu vrednost u Option, a vrati onu koja je tu bila.",
   "groups": [
    "rust"
   ],
   "related": [
    "is_some_and and is_none_or",
    "mem::replace",
    "Option::insert",
    "take",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     98,
     99,
     114,
     117,
     426,
     430
    ]
   }
  },
  {
   "title": "or_default",
   "slug": "or-default",
   "summary": "Upiše podrazumevanu vrednost ako ključa nema, i u oba slučaja vrati referencu na vrednost.",
   "groups": [
    "rust"
   ],
   "related": [
    "Canonical form",
    "Counting",
    "entry",
    "get_or_insert_with",
    "HashMap",
    "into_values"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     49,
     127,
     137,
     169,
     187,
     208,
     229,
     242,
     244,
     249,
     288,
     314,
     347,
     350,
     359,
     381,
     398,
     425
    ]
   }
  },
  {
   "title": "Ordering",
   "slug": "ordering",
   "summary": "Rezultat poređenja dve vrednosti, sa tačno tri mogućnosti: manje, jednako, veće.",
   "groups": [
    "rust"
   ],
   "related": [
    "BinaryHeap",
    "Binary search",
    "Lexicographic order",
    "match guards",
    "Reverse",
    "Sorting",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     15,
     16,
     18,
     35,
     135,
     149,
     154,
     165,
     167,
     179,
     215,
     248,
     249,
     279,
     349,
     350,
     367,
     376,
     425,
     462
    ]
   }
  },
  {
   "title": "overflowing_add",
   "slug": "overflowing-add",
   "summary": "Sabira i usput kaže da li je zbir izašao iz opsega tipa. Tako se prenosi između mašinskih reči.",
   "groups": [
    "rust"
   ],
   "related": [
    "Block-wise addition",
    "Carry propagation",
    "checked_mul",
    "i32::MIN and i32::MAX",
    "i64::from",
    "saturating_mul"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     67,
     415
    ]
   }
  },
  {
   "title": "Palindrome",
   "serbian": "Palindrom",
   "slug": "palindrom",
   "summary": "Niz koji se isto čita sleva nadesno i zdesna nalevo.",
   "groups": [
    "topics"
   ],
   "related": [
    "Interval DP",
    "Manacher's algorithm",
    "Math",
    "Parity",
    "Strings",
    "Two pointers"
   ],
   "problems": {
    "topics": [
     5,
     9,
     125,
     131,
     132,
     214,
     234,
     266,
     267,
     336,
     409,
     479
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Pareto front",
   "slug": "pareto-front",
   "summary": "Kad se poredi po dve mere, čuvaju se samo mogućnosti od kojih nijedna nije u svemu bolja od druge. Ostale smeju da se odbace.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backward DP",
    "Dynamic programming",
    "Greedy",
    "Prefix maxima",
    "Pruning",
    "retain",
    "Reverse",
    "Sorting",
    "State machine DP"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     174,
     321
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Parity",
   "serbian": "Parnost",
   "slug": "parnost",
   "summary": "Umesto celog broja pamti se samo da li je paran ili neparan. To je jedan bit, i često je dovoljan za odgovor.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Counting",
    "Modular arithmetic",
    "Palindrome",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     266,
     267,
     319,
     390,
     391,
     409,
     486,
     494
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "parse",
   "slug": "parse",
   "summary": "Pretvara tekst u broj ili drugi tip, i vraća grešku ako tekst nije ispravan.",
   "groups": [
    "rust"
   ],
   "related": [
    "Digit by digit",
    "f64",
    "if let",
    "String"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     7,
     8,
     65,
     93,
     150,
     165,
     241,
     248,
     271,
     297,
     385,
     386,
     394,
     428,
     449,
     468,
     483
    ]
   }
  },
  {
   "title": "partition",
   "slug": "partition",
   "summary": "Metoda iteratora koja elemente deli u dve zbirke prema uslovu i čuva njihov redosled.",
   "groups": [
    "rust"
   ],
   "related": [
    "extend",
    "partition_point",
    "retain",
    "Stable partition",
    "Vec",
    "Vec::drain"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     86,
     497
    ]
   }
  },
  {
   "title": "partition_point",
   "slug": "partition-point",
   "summary": "Binarna pretraga koja vraća granicu, odnosno mesto od kog uslov prestaje da važi.",
   "groups": [
    "rust"
   ],
   "related": [
    "Binary search",
    "binary_search",
    "Branchless search",
    "Intervals",
    "is_some_and and is_none_or",
    "Longest increasing subsequence",
    "Ordering",
    "partition",
    "Rotated array",
    "Slice",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     16,
     26,
     33,
     34,
     57,
     68,
     74,
     80,
     88,
     138,
     147,
     153,
     154,
     170,
     209,
     229,
     240,
     244,
     259,
     282,
     295,
     300,
     315,
     318,
     327,
     332,
     350,
     352,
     354,
     360,
     373,
     392,
     398,
     421,
     425,
     435,
     436,
     446,
     466,
     475,
     480,
     493,
     497
    ]
   }
  },
  {
   "title": "Pattern buckets",
   "serbian": "Kante po obrascu",
   "slug": "kante-po-obrascu",
   "summary": "Svaki zapis ide u nekoliko kanti, po jednu za svaki obrazac sa džokerom. Zapisi iz iste kante su slični, bez poređenja svakog sa svakim.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bidirectional BFS",
    "Breadth-first search",
    "Canonical form",
    "entry",
    "Graph",
    "Grouping consecutive runs",
    "HashMap",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     127
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "peekable",
   "slug": "peekable",
   "summary": "Iterator kome može da se vidi sledeći element pre nego što se uzme.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "get_or_insert_with",
    "Grouping consecutive runs",
    "impl Iterator",
    "Merging sorted arrays",
    "parse",
    "take_while",
    "while let",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     57,
     105,
     106,
     188,
     218,
     284,
     330,
     360,
     408,
     449
    ]
   }
  },
  {
   "title": "Permutations",
   "serbian": "Permutacije",
   "slug": "permutacije",
   "summary": "Svi redosledi u kojima mogu da stoje isti brojevi: koliko ih ima i kako se prolazi kroz njih.",
   "groups": [
    "topics"
   ],
   "related": [
    "Backtracking",
    "Brute force",
    "Combinations",
    "Cyclic sort",
    "Factorial",
    "Factorial number system",
    "Fisher-Yates shuffle",
    "Heap's algorithm",
    "Lexicographic order",
    "Skipping duplicates",
    "Sorting",
    "swap and reverse"
   ],
   "problems": {
    "topics": [
     31,
     46,
     47,
     51,
     60,
     267,
     351,
     357,
     384,
     484
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Pigeonhole principle",
   "serbian": "Golubiji princip",
   "slug": "golubiji-princip",
   "summary": "Ako n + 1 goluba uđe u n kućica, neka kućica ima bar dva. Isto tako, ako n brojeva ima zbir S, bar jedan je najmanje S / n. Iz toga se dobija granica koja kaže šta se ne mora ni gledati.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cyclic sort",
    "Direct addressing",
    "Information-theoretic lower bound",
    "Math",
    "Slow and fast pointers",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     164,
     229,
     287,
     418,
     457,
     466
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Pipeline",
   "serbian": "Cevovod",
   "slug": "cevovod",
   "summary": "Izlaz jedne komande ide pravo na ulaz sledeće. Delovi rade istovremeno, a međurezultat se nigde ne čuva ceo.",
   "groups": [
    "techniques"
   ],
   "related": [
    "awk",
    "Chunked reading",
    "Grouping consecutive runs",
    "Merge sort",
    "Shell scripting",
    "Sorting",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     192,
     194,
     195
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "position",
   "slug": "position",
   "summary": "Mesto prvog elementa koji ispunjava uslov. Za samo „da li postoji“ dovoljan je contains.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "binary_search",
    "let else",
    "rposition",
    "Slice",
    "str::find",
    "windows"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     73,
     80,
     105,
     106,
     161,
     162,
     166,
     186,
     242,
     255,
     268,
     271,
     277,
     299,
     318,
     330,
     350,
     368,
     379,
     380,
     381,
     383,
     389,
     392,
     402,
     433,
     463,
     465
    ]
   }
  },
  {
   "title": "pow",
   "serbian": "Stepenovanje celih brojeva",
   "slug": "pow",
   "summary": "Metoda koja ceo broj stepenuje celim izložiocem; brza je i tačna, ali rezultat lako izađe iz tipa.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_mul",
    "f64",
    "Fast exponentiation",
    "leading_zeros and ilog2",
    "Math",
    "saturating_mul",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     343,
     357,
     400,
     440,
     479
    ]
   }
  },
  {
   "title": "Prefix maxima",
   "serbian": "Prefiksni maksimumi",
   "slug": "prefiksni-maksimumi",
   "summary": "Za svako mesto se unapred izračuna najveća vrednost od početka do njega, pa se kasnije samo pročita.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Brute force",
    "Dynamic programming",
    "Monotonic queue",
    "Monotonic stack",
    "Prefix sums",
    "scan",
    "Sliding window",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     42,
     121,
     123,
     155,
     239,
     456
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Prefix products",
   "serbian": "Prefiksni proizvodi",
   "slug": "prefiksni-proizvodi",
   "summary": "Proizvod svega levo i svega desno od svakog mesta. Zajedno daju rezultat „svih osim ovog“ bez deljenja, i rade za svaku operaciju, i onu koja se ne poništava.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Forward and backward passes",
    "Greatest common divisor",
    "In-place modification",
    "Prefix maxima",
    "Prefix sums",
    "wrapping_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     238
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Prefix sums",
   "serbian": "Prefiksni zbirovi",
   "slug": "prefiksni-zbirovi",
   "summary": "Zbirovi od početka niza do svakog mesta. Zbir bilo kog dela je tada razlika dva broja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "2D prefix sums",
    "Array",
    "Complement lookup",
    "Difference array",
    "Fenwick tree",
    "fold",
    "HashMap",
    "Kadane's algorithm",
    "Prefix maxima",
    "Prefix products",
    "scan",
    "Segment tree",
    "Sliding window"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     53,
     68,
     134,
     207,
     209,
     210,
     253,
     296,
     303,
     304,
     307,
     308,
     310,
     325,
     327,
     346,
     363,
     364,
     370,
     388,
     410,
     437,
     444,
     497
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Pruning",
   "serbian": "Odsecanje",
   "slug": "odsecanje",
   "summary": "Pre ulaska u granu pretrage proveri da li ona uopšte može da uspe. Što je pitanje bolje, to je manje uzaludnog rada, ali i pitanje košta.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Brute force",
    "Candidate elimination",
    "Combinations",
    "Depth-first search",
    "Knapsack",
    "Minimax",
    "N-Queens",
    "Recursion",
    "Sorting",
    "Symmetry"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     39,
     40,
     51,
     52,
     77,
     79,
     87,
     93,
     111,
     131,
     140,
     163,
     212,
     216,
     254,
     291,
     317,
     318,
     322,
     373,
     401,
     411,
     416,
     464,
     465,
     473,
     474,
     488,
     490,
     492
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "push and pop",
   "slug": "push-i-pop",
   "summary": "Dodavanje na kraj i skidanje sa kraja, oba u O(1), za Vec i za String.",
   "groups": [
    "rust"
   ],
   "related": [
    "Backtracking",
    "extend",
    "last_mut",
    "Monotonic stack",
    "String",
    "Vec",
    "VecDeque",
    "Vec::insert",
    "while let",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     17,
     22,
     25,
     32,
     39,
     40,
     42,
     46,
     47,
     51,
     52,
     66,
     68,
     71,
     77,
     78,
     84,
     85,
     86,
     90,
     92,
     93,
     94,
     95,
     100,
     101,
     103,
     104,
     105,
     106,
     110,
     111,
     112,
     113,
     120,
     129,
     140,
     144,
     145,
     147,
     150,
     155,
     173,
     188,
     199,
     200,
     204,
     207,
     210,
     212,
     216,
     224,
     226,
     227,
     230,
     232,
     241,
     250,
     254,
     255,
     257,
     261,
     270,
     272,
     273,
     283,
     285,
     295,
     297,
     298,
     301,
     302,
     305,
     308,
     310,
     316,
     321,
     323,
     331,
     332,
     339,
     341,
     345,
     366,
     368,
     381,
     385,
     388,
     394,
     399,
     404,
     417,
     422,
     425,
     428,
     431,
     437,
     439,
     445,
     449,
     465,
     469,
     484,
     489,
     490,
     491,
     496
    ]
   }
  },
  {
   "title": "Quadratic equation",
   "serbian": "Kvadratna jednačina",
   "slug": "kvadratna-jednacina",
   "summary": "Kad se znaju zbir i proizvod dva broja, sami brojevi se dobijaju jednim korenom, bez isprobavanja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Arithmetic series",
    "Complement lookup",
    "f64",
    "Math",
    "Newton's method",
    "Trial division",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     479
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Quadtree",
   "serbian": "Kvadratno stablo",
   "slug": "kvadratno-stablo",
   "summary": "Stablo u kom svaki čvor pokriva kvadrat, a njegovo četvoro dece četiri četvrtine tog kvadrata. Gde se ništa ne menja, dovoljan je jedan čvor za celu oblast.",
   "groups": [
    "structures"
   ],
   "related": [
    "2D prefix sums",
    "Bit packing",
    "Bottom-up tree recursion",
    "Divide and conquer",
    "Matrix",
    "Option<Box<T>>",
    "Recursion",
    "Segment tree"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     427
    ],
    "rust": []
   }
  },
  {
   "title": "Queue",
   "serbian": "Red",
   "slug": "red",
   "summary": "Zbirka u kojoj prvi ušao prvi izlazi. Dodaje se na kraj, skida sa čela, pa je to suprotnost steku.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Breadth-first search",
    "In-place modification",
    "Level-order traversal",
    "Ring buffer",
    "Round robin",
    "Stack",
    "Stack using a queue",
    "VecDeque"
   ],
   "problems": {
    "topics": [
     210,
     225,
     232,
     281,
     346,
     353,
     359,
     362,
     379
    ],
    "techniques": [],
    "structures": [
     310,
     499
    ],
    "rust": []
   }
  },
  {
   "title": "Quickselect",
   "serbian": "Izbor k-tog elementa",
   "slug": "izbor-k-tog-elementa",
   "summary": "Nađi element koji bi posle sortiranja bio na mestu k, a da se ostalo ne sortira.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Binary search",
    "Binary search on the answer",
    "Counting",
    "Dutch national flag",
    "Median",
    "Slice",
    "Sorting",
    "Two heaps",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     4,
     60,
     188,
     215,
     274,
     280,
     295,
     296,
     324,
     347,
     373,
     378,
     455,
     462
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Radix sort",
   "serbian": "Radiks sortiranje",
   "slug": "radiks-sortiranje",
   "summary": "Celi brojevi se uređuju bez ijednog poređenja: razvrstaju se po najnižoj cifri, pa po sledećoj, do najviše. Za brojeve fiksne širine to je O(n).",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Counting",
    "Direct addressing",
    "mem::swap",
    "Sorting",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     128,
     164,
     217
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Random numbers",
   "serbian": "Slučajni brojevi",
   "slug": "slucajni-brojevi",
   "summary": "Kako se bez spoljnog paketa dobija slučajan broj od 0 do n − 1, zašto ostatak pri deljenju nije pošten i kako se to proverava.",
   "groups": [
    "topics"
   ],
   "related": [
    "Bit shifts",
    "Fisher-Yates shuffle",
    "HashSet",
    "Math",
    "Modular arithmetic",
    "Rejection sampling",
    "Reservoir sampling",
    "swap_remove",
    "wrapping_add",
    "XOR"
   ],
   "problems": {
    "topics": [
     380,
     381,
     382,
     384,
     398,
     470,
     478,
     497
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Ranking",
   "serbian": "Rangiranje",
   "slug": "rangiranje",
   "summary": "Dodeljivanje mesta po vrednosti; ključno pitanje je šta dobijaju jednake vrednosti i prva posle njih.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Adjacent rows",
    "Databases",
    "NULL in SQL",
    "Quickselect",
    "Sorting",
    "Subquery",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     176,
     177,
     178,
     184,
     185
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Rc and RefCell",
   "slug": "rc-i-refcell",
   "summary": "Rc daje više vlasnika istoj vrednosti, a RefCell dozvoljava izmenu kroz deljenu referencu.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "Binary tree",
    "borrow and borrow_mut",
    "clone",
    "Lifetimes",
    "Option<Box<T>>"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     94,
     95,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     124,
     129,
     133,
     138,
     141,
     142,
     144,
     145,
     156,
     160,
     173,
     199,
     222,
     226,
     230,
     235,
     236,
     250,
     257,
     270,
     272,
     285,
     297,
     298,
     314,
     333,
     337,
     359,
     366,
     404,
     426,
     428,
     429,
     430,
     431,
     432,
     437,
     449,
     450
    ]
   }
  },
  {
   "title": "Read and write pointers",
   "slug": "citanje-i-pisanje",
   "summary": "Dva indeksa kroz isti niz: jedan čita svaki element, a drugi upisuje samo ono što ostaje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "copy_within",
    "dedup",
    "In-place modification",
    "retain",
    "Two pointers",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     26,
     27,
     71,
     80,
     283,
     349,
     350,
     402,
     443,
     448,
     481
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Recursion",
   "serbian": "Rekurzija",
   "slug": "rekurzija",
   "summary": "Funkcija rešava zadatak tako što istu funkciju pozove za manji zadatak.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Depth-first search",
    "Divide and conquer",
    "Linked list",
    "Math",
    "Memoization",
    "Option<Box<T>>",
    "Stack"
   ],
   "problems": {
    "topics": [
     2,
     10,
     17,
     19,
     20,
     21,
     22,
     24,
     25,
     29,
     37,
     38,
     44,
     50,
     51,
     52,
     62,
     63,
     64,
     70,
     72,
     77,
     78,
     79,
     82,
     83,
     86,
     87,
     90,
     91,
     94,
     95,
     96,
     98,
     99,
     100,
     101,
     104,
     105,
     106,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     116,
     117,
     118,
     120,
     124,
     129,
     139,
     140,
     144,
     145,
     156,
     203,
     206,
     212,
     216,
     234,
     241,
     247,
     250,
     254,
     255,
     257,
     273,
     297,
     298,
     301,
     306,
     328,
     329,
     333,
     337,
     339,
     341,
     351,
     357,
     364,
     366,
     369,
     385,
     390,
     394,
     395,
     397,
     404,
     425,
     427,
     428,
     431,
     439,
     445,
     450,
     486,
     489,
     491
    ],
    "techniques": [
     2,
     10,
     17,
     19,
     20,
     21,
     22,
     24,
     25,
     29,
     38,
     39,
     40,
     44,
     45,
     46,
     47,
     53,
     55,
     62,
     63,
     64,
     70,
     72,
     77,
     78,
     81,
     82,
     83,
     84,
     86,
     87,
     90,
     91,
     92,
     93,
     94,
     95,
     96,
     97,
     98,
     99,
     100,
     101,
     102,
     103,
     104,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     115,
     116,
     117,
     118,
     120,
     122,
     124,
     129,
     132,
     133,
     138,
     139,
     144,
     145,
     148,
     150,
     153,
     154,
     156,
     163,
     173,
     199,
     203,
     206,
     207,
     222,
     224,
     226,
     227,
     230,
     234,
     235,
     236,
     241,
     254,
     255,
     256,
     257,
     269,
     270,
     273,
     276,
     292,
     297,
     298,
     300,
     309,
     328,
     329,
     331,
     337,
     339,
     341,
     344,
     364,
     366,
     369,
     375,
     385,
     386,
     390,
     394,
     395,
     397,
     403,
     404,
     426,
     428,
     429,
     430,
     431,
     437,
     439,
     445,
     449,
     450,
     471,
     472,
     486,
     489,
     491,
     494
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Recursive descent parsing",
   "serbian": "Rastavljanje po gramatici",
   "slug": "rastavljanje-po-gramatici",
   "summary": "Pravila zapisa se pretvore u funkcije, po jedna za svaki deo, i svaka zove one od kojih se taj deo sastoji.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Finite automaton",
    "parse",
    "Recursion",
    "split_once",
    "Stack",
    "Strings",
    "strip_prefix"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     65,
     150,
     224,
     331,
     385,
     394,
     439
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Regular expressions",
   "serbian": "Regularni izrazi",
   "slug": "regularni-izrazi",
   "summary": "Kratak zapis koji opisuje kako tekst izgleda; program po njemu traži, proverava ili izdvaja tekst.",
   "groups": [
    "techniques"
   ],
   "related": [
    "awk",
    "Canonical form",
    "Finite automaton",
    "Pipeline",
    "Shell scripting",
    "Strings",
    "Wildcard matching"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     193
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Rejection sampling",
   "serbian": "Uzorkovanje odbacivanjem",
   "slug": "uzorkovanje-odbacivanjem",
   "summary": "Slučajan izbor iz neugodnog skupa: biraj iz većeg i lakšeg, a sve što je van traženog odbaci i pokušaj ponovo.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Digit by digit",
    "Fisher-Yates shuffle",
    "Inverse transform sampling",
    "Math",
    "Modular arithmetic",
    "Random numbers",
    "Reservoir sampling"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     470,
     478
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Relational table",
   "serbian": "Relaciona tabela",
   "slug": "relaciona-tabela",
   "summary": "Skup redova istog oblika, bez redosleda; veza između dve tabele je jednaka vrednost, a ne pokazivač.",
   "groups": [
    "structures"
   ],
   "related": [
    "Databases",
    "Hash table",
    "Self join",
    "Subquery",
    "Table join"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     175,
     176,
     177,
     178,
     180,
     181,
     182,
     183,
     184,
     185,
     196,
     197,
     262
    ],
    "rust": []
   }
  },
  {
   "title": "repeat",
   "slug": "repeat",
   "summary": "Tekst ili niz ponovljen k puta, u jednom potezu. Za k = 0 je rezultat prazan, pa ivični slučajevi nestaju.",
   "groups": [
    "rust"
   ],
   "related": [
    "clone",
    "format!",
    "String",
    "Vec",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     51,
     68,
     394,
     459,
     471
    ]
   }
  },
  {
   "title": "Repeated passes",
   "serbian": "Ponavljanje prolaza",
   "slug": "ponavljanje-prolaza",
   "summary": "Prođi ceo spisak, uradi sve što trenutno može, pa kreni ispočetka, sve dok prolaz išta promeni.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Constraint propagation",
    "Graph",
    "Kahn's algorithm",
    "Three-color DFS",
    "Topological sort"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     210,
     269,
     286,
     364,
     394,
     402,
     407,
     417,
     452,
     455,
     467,
     481
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Rerooting",
   "serbian": "Premeštanje korena",
   "slug": "premestanje-korena",
   "summary": "Odgovor za svaki mogući koren stabla iz samo dva prolaza. Kad koren pređe na susedni čvor, menja se samo jedna veza, pa se nov odgovor izračuna iz starog.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bottom-up tree recursion",
    "DP on trees",
    "Dynamic programming",
    "Forward and backward passes",
    "Graph",
    "Leaf peeling",
    "Prefix products",
    "Tree center"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     310
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Reservoir sampling",
   "serbian": "Rezervoarsko uzorkovanje",
   "slug": "rezervoarsko-uzorkovanje",
   "summary": "Pošten slučajan uzorak iz toka čija se dužina ne zna, u jednom prolazu i sa memorijom samo za uzorak.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Auxiliary array",
    "Boyer-Moore voting",
    "Counting",
    "Fisher-Yates shuffle",
    "Linked list",
    "Random numbers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     382,
     398,
     497
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "resize",
   "slug": "resize",
   "summary": "Dovede Vec na zadatu dužinu; ako mora da poraste, nova mesta popuni istom vrednošću.",
   "groups": [
    "rust"
   ],
   "related": [
    "Difference array",
    "extend",
    "fill",
    "push and pop",
    "repeat",
    "truncate",
    "Vec",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     370,
     408,
     423,
     451,
     472
    ]
   }
  },
  {
   "title": "retain",
   "slug": "retain",
   "summary": "Metoda koja u nizu ostavlja samo elemente koji ispunjavaju uslov, u jednom prolazu i bez novog niza.",
   "groups": [
    "rust"
   ],
   "related": [
    "dedup",
    "HashMap",
    "HashSet",
    "partition",
    "Read and write pointers",
    "Round robin",
    "swap_remove",
    "Vec",
    "Vec::drain",
    "Vec::remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     27,
     37,
     56,
     146,
     174,
     273,
     281,
     347,
     420,
     452,
     500
    ]
   }
  },
  {
   "title": "rev",
   "slug": "rev",
   "summary": "Obilazi elemente od poslednjeg ka prvom, bez pravljenja obrnute kopije.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "Digit by digit",
    "enumerate",
    "rposition",
    "String",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     7,
     13,
     29,
     31,
     32,
     39,
     40,
     42,
     54,
     55,
     58,
     59,
     66,
     67,
     69,
     70,
     71,
     83,
     84,
     85,
     88,
     89,
     97,
     101,
     106,
     107,
     110,
     115,
     119,
     120,
     123,
     124,
     125,
     135,
     151,
     152,
     156,
     161,
     171,
     174,
     203,
     206,
     214,
     238,
     246,
     248,
     250,
     274,
     275,
     276,
     286,
     289,
     297,
     306,
     307,
     310,
     312,
     315,
     321,
     324,
     328,
     330,
     334,
     336,
     337,
     341,
     344,
     347,
     355,
     356,
     360,
     361,
     368,
     375,
     392,
     396,
     403,
     405,
     410,
     415,
     416,
     428,
     431,
     436,
     439,
     443,
     451,
     456,
     464,
     466,
     469,
     471,
     474,
     479,
     482,
     483,
     484,
     486,
     490,
     498
    ]
   }
  },
  {
   "title": "Reverse",
   "slug": "reverse",
   "summary": "Omotač koji obrće poređenje, pa sortiranje i hip rade od najvećeg ka najmanjem.",
   "groups": [
    "rust"
   ],
   "related": [
    "BinaryHeap",
    "Ordering",
    "Sorting",
    "sort_unstable_by_key",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     11,
     23,
     64,
     174,
     179,
     215,
     253,
     264,
     295,
     318,
     347,
     354,
     373,
     378,
     406,
     407,
     420,
     451,
     480,
     499
    ]
   }
  },
  {
   "title": "Reverse Polish notation",
   "serbian": "Obrnuta poljska notacija",
   "slug": "obrnuta-poljska-notacija",
   "summary": "Zapis izraza u kom operator stoji iza svojih operanada, pa nisu potrebne ni zagrade ni pravila prednosti.",
   "groups": [
    "topics"
   ],
   "related": [
    "Bottom-up tree recursion",
    "match",
    "parse",
    "Recursion",
    "Recursive descent parsing",
    "Stack",
    "Tree traversal"
   ],
   "problems": {
    "topics": [
     150
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Reversing a linked list",
   "serbian": "Obrtanje povezane liste",
   "slug": "obrtanje-povezane-liste",
   "summary": "Skidaj čvor po čvor sa početka i stavljaj ga ispred već skinutih. Tako se sve strelice okrenu u jednom prolazu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "In-place modification",
    "Linked list",
    "&mut Option",
    "Slow and fast pointers",
    "Stack",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     25,
     61,
     92,
     143,
     156,
     206,
     234,
     369,
     445
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Ring buffer",
   "serbian": "Kružni bafer",
   "slug": "kruzni-bafer",
   "summary": "Niz stalne dužine u kom iza poslednjeg mesta dolazi prvo, pa se nov podatak upisuje preko najstarijeg i ništa se ne pomera.",
   "groups": [
    "structures"
   ],
   "related": [
    "Chunked reading",
    "LRU cache",
    "mem::replace",
    "Modular arithmetic",
    "Monotonic queue",
    "Queue",
    "Round robin",
    "Sliding window",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     346,
     362
    ],
    "rust": []
   }
  },
  {
   "title": "Rolling array",
   "serbian": "Jedan red tabele",
   "slug": "jedan-red-tabele",
   "summary": "Kad polje zavisi samo od prethodnog i sopstvenog reda, cela tabela se zameni jednim redom koji se prepisuje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Dynamic programming",
    "Edit distance",
    "Grid traversal",
    "In-place modification",
    "Knapsack",
    "Matrix",
    "Memoization"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     62,
     63,
     64,
     72,
     85,
     96,
     97,
     115,
     119,
     120,
     123,
     161,
     174,
     200,
     221,
     256,
     265,
     292,
     309,
     361,
     410,
     416,
     474,
     486,
     494
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Rolling hash",
   "serbian": "Kotrljajući heš",
   "slug": "kotrljajuci-hes",
   "summary": "Heš prozora koji se pri pomeranju popravi u stalnom broju koraka, umesto da se računa iznova.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Digit by digit",
    "Hash table",
    "Knuth-Morris-Pratt",
    "Sliding window",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     28,
     30,
     214,
     306,
     336
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Roman numerals",
   "serbian": "Rimski brojevi",
   "slug": "rimski-brojevi",
   "summary": "Zapis sa sedam slova, u kom se vrednosti sabiraju, a četvorke i devetke pišu oduzimanjem.",
   "groups": [
    "topics"
   ],
   "related": [
    "Digit by digit",
    "Greedy",
    "Math",
    "Strings"
   ],
   "problems": {
    "topics": [
     12,
     13
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Root-to-leaf path",
   "serbian": "Put od korena do lista",
   "slug": "put-od-korena-do-lista",
   "summary": "Podatak se nosi niz stablo, a pitanje se postavlja tek na čvoru bez dece. Šta se nosi, kada se proverava i ko čisti za sobom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Binary tree",
    "Bottom-up tree recursion",
    "Depth-first search",
    "Level-order traversal",
    "Pruning",
    "push and pop",
    "Recursion",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     111,
     112,
     113,
     129,
     235,
     236,
     257,
     388
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Rotated array",
   "serbian": "Rotiran niz",
   "slug": "rotiran-niz",
   "summary": "Uređen niz čiji je početak prebačen na kraj: dva rastuća dela i jedan prekid između njih.",
   "groups": [
    "topics"
   ],
   "related": [
    "Array",
    "Binary search",
    "binary_search",
    "partition_point",
    "Sorting"
   ],
   "problems": {
    "topics": [
     33,
     81,
     153,
     154
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "rotate_left and rotate_right",
   "slug": "rotate-left-i-rotate-right",
   "summary": "Pomeraju ceo isečak ukrug: ono što ispadne na jednom kraju vraća se na drugi.",
   "groups": [
    "rust"
   ],
   "related": [
    "Cycle and stride",
    "Cyclic sort",
    "fill",
    "In-place modification",
    "Slice",
    "swap and reverse",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     61,
     186,
     189,
     190,
     340
    ]
   }
  },
  {
   "title": "Round robin",
   "serbian": "Kružni raspored",
   "slug": "kruzni-raspored",
   "summary": "Učesnici dolaze na red ukrug, svaki po jedan korak, pa niko ne čeka da neko drugi završi sve svoje.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Cycle and stride",
    "impl Iterator",
    "Interleaving",
    "Merging sorted arrays",
    "Queue",
    "retain",
    "Simulation",
    "Task scheduling",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     281
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "rposition",
   "slug": "rposition",
   "summary": "Traži od kraja, ali vraća mesto brojano od početka.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "partition_point",
    "position",
    "rev",
    "Slice",
    "windows"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     31,
     44,
     46,
     47,
     60,
     66,
     71,
     77,
     81,
     146,
     154,
     227,
     267,
     340,
     484,
     485
    ]
   }
  },
  {
   "title": "saturating_mul",
   "slug": "saturating-mul",
   "summary": "Množenje koje se, umesto da prekorači tip, zadrži na njegovoj najbližoj granici.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_mul",
    "Digit by digit",
    "Math",
    "wrapping_add"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     8,
     278,
     313,
     321,
     408,
     483
    ]
   }
  },
  {
   "title": "scan",
   "slug": "scan",
   "summary": "Kao map, ali nosi stanje kroz prolaz. Daje sve međurezultate, a ne samo poslednji.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "fold",
    "Prefix maxima",
    "Prefix sums",
    "rev",
    "take_while",
    "windows",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     42
    ]
   }
  },
  {
   "title": "Segment tree",
   "serbian": "Segmentno stablo",
   "slug": "segmentno-stablo",
   "summary": "Odgovori za polovine, četvrtine i sve manje delove niza, pa se odgovor za bilo koji deo sastavi od nekoliko gotovih, i posle izmene.",
   "groups": [
    "techniques",
    "structures"
   ],
   "related": [
    "Binary tree",
    "Complete binary tree",
    "Divide and conquer",
    "Fenwick tree",
    "i32::MIN and i32::MAX",
    "impl Fn",
    "Kadane's algorithm",
    "Monotonic queue",
    "Prefix sums",
    "Square root decomposition"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     307,
     313
    ],
    "structures": [
     307,
     313
    ],
    "rust": []
   }
  },
  {
   "title": "Self join",
   "serbian": "Samospajanje",
   "slug": "samospajanje",
   "summary": "Ista tabela se u upitu navede dvaput, pod dva imena, da bi se dva njena reda našla jedan pored drugog.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Adjacent rows",
    "Databases",
    "GROUP BY and aggregates",
    "Relational table",
    "Subquery",
    "Table join",
    "Window function"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     180,
     181,
     182,
     184,
     185,
     196,
     197
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Serialization",
   "serbian": "Serijalizacija",
   "slug": "serijalizacija",
   "summary": "Struktura iz memorije se pretvara u niz bajtova ili tekst, iz kog se kasnije vraća ista takva struktura.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bijection",
    "Bit packing",
    "Canonical form",
    "Escaping",
    "from_be_bytes and to_be_bytes",
    "Length prefix",
    "N-ary tree",
    "Recursive descent parsing",
    "Tree from traversals",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     297,
     331,
     385,
     428,
     449
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Set intersection",
   "serbian": "Presek skupova",
   "slug": "presek-skupova",
   "summary": "Šta postoji na obe strane. Isti posao se radi oznakama, hešom, bitovima, dvama pokazivačima ili skokovima, a izbor zavisi od toga da li je ulaz uređen i koliko su strane nejednake.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bitmask",
    "Chunked reading",
    "Counting",
    "Direct addressing",
    "Exponential search",
    "HashSet",
    "Inverted index",
    "Merging sorted arrays",
    "Table join",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     349,
     350,
     425
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Shell scripting",
   "serbian": "Shell skripte",
   "slug": "shell-skripte",
   "summary": "Shell pokreće male programe i spaja im ulaze i izlaze. Podatak je tekst, a jedinica obrade je red.",
   "groups": [
    "topics"
   ],
   "related": [
    "awk",
    "Chunked reading",
    "Pipeline",
    "Regular expressions",
    "Strings"
   ],
   "problems": {
    "topics": [
     192,
     193,
     194,
     195
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Shift-And",
   "slug": "shift-and",
   "summary": "Traži reč u tekstu tako što svi započeti pokušaji napreduju odjednom, kao bitovi jednog broja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Finite automaton",
    "Knuth-Morris-Pratt",
    "Myers' bit-parallel algorithm",
    "str::find",
    "Wildcard matching"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     44,
     97
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Shifting values",
   "serbian": "Pomeranje vrednosti",
   "slug": "pomeranje-vrednosti",
   "summary": "Rupa se zatvara tako što se vrednosti iza nje pomere za jedno mesto, a mesta ostaju gde jesu. U nizu je to pravilo, a u povezanoj listi skoro uvek suvišan posao.",
   "groups": [
    "techniques"
   ],
   "related": [
    "copy_within",
    "Hash table",
    "Insertion sort",
    "Linked list",
    "Node skipping",
    "retain",
    "swap_remove",
    "Vec::insert",
    "Vec::remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     237,
     443
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Sieve",
   "serbian": "Sito",
   "slug": "sito",
   "summary": "Umesto da se svaki broj ispituje, redom se precrtavaju umnošci prostih brojeva. Ono što ostane neprecrtano je prosto.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Direct addressing",
    "fill",
    "Greatest common divisor",
    "Math",
    "step_by",
    "Trial division",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     204
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Sign as a marker",
   "serbian": "Oznaka u znaku broja",
   "slug": "oznaka-u-znaku",
   "summary": "Minus na mestu v − 1 znači „broj v je viđen“. Niz tako služi kao sopstvena tabela, bez dodatne memorije.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Cyclic sort",
    "Direct addressing",
    "First row and column as markers",
    "Hash table",
    "In-place modification",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     41,
     442,
     448
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Simulation",
   "serbian": "Simulacija",
   "slug": "simulacija",
   "summary": "Uradi tačno ono što je u zadatku opisano, korak po korak, i prati stanje.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Brute force",
    "Cellular automaton",
    "Cycle and stride",
    "Finite automaton",
    "Matrix",
    "Spiral traversal"
   ],
   "problems": {
    "topics": [
     495
    ],
    "techniques": [
     6,
     20,
     38,
     43,
     54,
     59,
     65,
     68,
     134,
     135,
     157,
     158,
     168,
     202,
     246,
     251,
     258,
     281,
     289,
     319,
     335,
     348,
     353,
     355,
     365,
     366,
     384,
     390,
     393,
     400,
     412,
     414,
     418,
     440,
     441,
     453,
     463,
     466,
     468,
     489,
     490,
     498,
     499
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Skipping duplicates",
   "serbian": "Preskakanje duplikata",
   "slug": "preskakanje-duplikata",
   "summary": "Kad su jednake vrednosti u sortiranom nizu jedna do druge, ponovljeno rešenje se izbegava jednim poređenjem sa prethodnim brojem.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "chunk_by",
    "Combinations",
    "dedup",
    "Doubling",
    "HashSet",
    "Sorting",
    "Subsets",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     15,
     18,
     40,
     47,
     90,
     301,
     465,
     473,
     491
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Slice",
   "serbian": "Isečak",
   "slug": "isecak",
   "summary": "Pogled na uzastopni deo niza, &[T]: samo početak i dužina, bez kopiranja elemenata.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "as_bytes",
    "chunk_by",
    "chunks",
    "chunks_exact",
    "copy_from_slice",
    "extend",
    "fill",
    "get",
    "Lifetimes",
    "partition_point",
    "rotate_left and rotate_right",
    "Slice patterns",
    "split",
    "split_at",
    "split_at_mut",
    "swap and reverse",
    "Vec",
    "windows"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     4,
     15,
     16,
     18,
     20,
     22,
     27,
     31,
     33,
     34,
     39,
     40,
     42,
     45,
     47,
     53,
     54,
     55,
     59,
     62,
     63,
     64,
     68,
     70,
     75,
     78,
     81,
     84,
     87,
     88,
     90,
     105,
     106,
     108,
     109,
     113,
     120,
     121,
     122,
     132,
     139,
     140,
     152,
     153,
     154,
     161,
     163,
     167,
     186,
     189,
     198,
     207,
     209,
     213,
     214,
     217,
     227,
     228,
     241,
     247,
     248,
     254,
     255,
     259,
     265,
     267,
     274,
     303,
     304,
     306,
     309,
     311,
     318,
     321,
     334,
     335,
     339,
     361,
     364,
     370,
     392,
     393,
     395,
     396,
     401,
     403,
     419,
     421,
     429,
     459,
     467,
     469,
     474,
     485,
     486,
     491,
     496,
     498
    ]
   }
  },
  {
   "title": "Slice patterns",
   "serbian": "Šabloni isečaka",
   "slug": "sabloni-isecaka",
   "summary": "Uzorci kao [prvi, ostatak @ ..], koji niz istovremeno provere i rastave na delove.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "if let",
    "match guards",
    "Recursion",
    "Slice",
    "split_first and split_last"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     10,
     17,
     44,
     53,
     72,
     79,
     91,
     92,
     121,
     150,
     198,
     211,
     212,
     213,
     218,
     223,
     256,
     276,
     344,
     431,
     462,
     469,
     486
    ]
   }
  },
  {
   "title": "Sliding window",
   "serbian": "Klizni prozor",
   "slug": "klizni-prozor",
   "summary": "Dva indeksa drže početak i kraj neprekidnog dela niza i pomeraju se samo napred.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Counting",
    "Direct addressing",
    "HashSet",
    "is_some_and and is_none_or",
    "Monotonic queue",
    "Ring buffer",
    "Rolling hash",
    "Strings",
    "Two pointers",
    "VecDeque"
   ],
   "problems": {
    "topics": [
     209,
     219,
     220,
     239,
     340,
     346,
     359,
     362,
     395,
     424,
     438,
     480,
     487
    ],
    "techniques": [
     3,
     30,
     76,
     159,
     187,
     209,
     219,
     220,
     239,
     272,
     340,
     346,
     359,
     362,
     393,
     395,
     396,
     424,
     438,
     480,
     485,
     487
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Slow and fast pointers",
   "serbian": "Spori i brzi pokazivač",
   "slug": "spori-i-brzi-pokazivac",
   "summary": "Dva pokazivača idu istim putem, a razlika među njima govori ono što jedan ne može da sazna.",
   "groups": [
    "techniques"
   ],
   "related": [
    "as_mut and as_ref",
    "Cycle and stride",
    "Linked list",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     19,
     109,
     141,
     142,
     160,
     166,
     202,
     287,
     457
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Smooth numbers",
   "serbian": "Glatki brojevi",
   "slug": "glatki-brojevi",
   "summary": "Brojevi koji se rastavljaju samo na male proste činioce. Sa granicom 5 to su proizvodi dvojki, trojki i petica, koje LeetCode zove ružnim brojevima.",
   "groups": [
    "topics"
   ],
   "related": [
    "BinaryHeap",
    "Factorial",
    "Greatest common divisor",
    "Math",
    "Merging sorted arrays",
    "Modular arithmetic",
    "Trial division"
   ],
   "problems": {
    "topics": [
     263,
     264,
     313
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "sort_by",
   "slug": "sort-by",
   "summary": "Sortira niz na mestu po poretku koji zada funkcija za dva elementa, kad redosled ne može ili ne treba da se svede na ključ.",
   "groups": [
    "rust"
   ],
   "related": [
    "Lexicographic order",
    "max_by_key",
    "Ordering",
    "Reverse",
    "Sorting",
    "Sorting by concatenation",
    "sort_unstable_by_key"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     179,
     249,
     272,
     274,
     347,
     355,
     414
    ]
   }
  },
  {
   "title": "Sorting",
   "serbian": "Sortiranje",
   "slug": "sortiranje",
   "summary": "Uredi podatke, da bi jedno poređenje moglo da odbaci mnogo mogućnosti odjednom.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Binary search",
    "binary_search",
    "Canonical form",
    "Divide and conquer",
    "Dutch national flag",
    "Insertion sort",
    "Intervals",
    "Merge sort",
    "Merging sorted arrays",
    "Ordering",
    "partition_point",
    "Quickselect",
    "Radix sort",
    "Skipping duplicates",
    "sort_unstable_by_key",
    "Stable partition",
    "Sweep line",
    "Two pointers"
   ],
   "problems": {
    "topics": [
     147,
     148,
     164,
     169,
     179,
     215,
     217,
     242,
     252,
     274,
     280,
     314,
     315,
     324,
     327,
     347,
     349,
     350,
     354,
     355,
     356,
     358,
     360,
     373,
     378,
     383,
     389,
     391,
     406,
     414,
     436,
     451,
     455,
     462,
     475,
     493
    ],
    "techniques": [
     1,
     4,
     11,
     15,
     16,
     18,
     21,
     23,
     31,
     40,
     41,
     46,
     47,
     49,
     56,
     57,
     75,
     88,
     90,
     99,
     102,
     128,
     135,
     136,
     137,
     138,
     147,
     148,
     149,
     164,
     169,
     176,
     177,
     184,
     185,
     187,
     192,
     194,
     215,
     217,
     219,
     229,
     242,
     249,
     252,
     253,
     259,
     260,
     266,
     268,
     272,
     274,
     280,
     314,
     318,
     324,
     325,
     329,
     332,
     347,
     349,
     350,
     354,
     355,
     356,
     360,
     368,
     370,
     383,
     384,
     386,
     389,
     391,
     398,
     406,
     411,
     414,
     417,
     421,
     425,
     435,
     436,
     442,
     446,
     447,
     451,
     452,
     453,
     454,
     455,
     462,
     469,
     472,
     475,
     480
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Sorting by concatenation",
   "serbian": "Sortiranje po spoju",
   "slug": "sortiranje-po-spoju",
   "summary": "Delovi se ređaju po tome da li je spoj „ab“ veći od spoja „ba“. Isti poredak daje i ključ po elementu: cifre ponovljene bez kraja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Greedy",
    "Lexicographic order",
    "Reverse",
    "sort_by",
    "Sorting",
    "sort_unstable_by_key"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     179
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "sort_unstable_by_key",
   "slug": "sort-unstable-by-key",
   "summary": "Sortira niz u mestu po vrednosti koju izračuna zadata funkcija, bez čuvanja redosleda jednakih.",
   "groups": [
    "rust"
   ],
   "related": [
    "enumerate",
    "max_by_key",
    "Ordering",
    "Reverse",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     11,
     56,
     135,
     252,
     253,
     318,
     354,
     370,
     384,
     398,
     406,
     435,
     436,
     451,
     452
    ]
   }
  },
  {
   "title": "Sparse matrix",
   "serbian": "Retka matrica",
   "slug": "retka-matrica",
   "summary": "Tabela u kojoj su skoro sva polja nule, zapisana tako da se čuvaju samo popunjena, red po red.",
   "groups": [
    "structures"
   ],
   "related": [
    "Graph",
    "HashMap",
    "Matrix",
    "Matrix transpose",
    "Prefix sums",
    "Slice",
    "Table join",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     311
    ],
    "rust": []
   }
  },
  {
   "title": "Spiral traversal",
   "serbian": "Obilazak po spirali",
   "slug": "obilazak-po-spirali",
   "summary": "Prođi kroz tabelu prsten po prsten, od spoljne ivice ka sredini, bez oznaka o tome gde si bio.",
   "groups": [
    "techniques"
   ],
   "related": [
    "checked_add_signed",
    "Diagonal traversal",
    "extend",
    "In-place modification",
    "Matrix",
    "Matrix transpose",
    "Simulation",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     54,
     59
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "splice",
   "slug": "splice",
   "summary": "Zamenjuje deo niza drugim elementima, čak i kad ih nije isti broj. Ostatak se pomeri samo jednom.",
   "groups": [
    "rust"
   ],
   "related": [
    "In-place modification",
    "Intervals",
    "partition_point",
    "retain",
    "swap_remove",
    "Vec",
    "Vec::drain",
    "Vec::insert"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     57,
     443
    ]
   }
  },
  {
   "title": "split",
   "slug": "split",
   "summary": "Deli isečak ili tekst na delove na mestu razdvajača, bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunk_by",
    "chunks",
    "join and concat",
    "Slice",
    "split_at",
    "split_once",
    "split_whitespace",
    "str::find",
    "String",
    "Strings",
    "strip_prefix"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     44,
     71,
     165,
     186,
     271,
     290,
     294,
     297,
     331,
     361,
     388,
     395,
     428,
     434,
     449,
     468
    ]
   }
  },
  {
   "title": "split_at",
   "slug": "split-at",
   "summary": "Deli tekst ili isečak na dva susedna dela na zadatom mestu, bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "Length prefix",
    "Lifetimes",
    "Recursive descent parsing",
    "Slice",
    "split",
    "split_at_mut",
    "split_first and split_last",
    "split_once",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     93,
     105,
     106,
     108,
     109,
     121,
     123,
     125,
     153,
     154,
     198,
     214,
     215,
     218,
     239,
     255,
     271,
     280,
     291,
     315,
     324,
     327,
     336,
     363,
     421,
     427,
     431,
     472,
     482,
     493
    ]
   }
  },
  {
   "title": "split_at_mut",
   "slug": "split-at-mut",
   "summary": "Deli isečak na dva dela koji se ne preklapaju, pa oba mogu da se menjaju istovremeno.",
   "groups": [
    "rust"
   ],
   "related": [
    "chunks",
    "Matrix",
    "Matrix transpose",
    "mem::swap",
    "mem::take",
    "Slice",
    "split_at",
    "split_first and split_last",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     48,
     75,
     87,
     120,
     189,
     216,
     241,
     256,
     304,
     308,
     322,
     338,
     471
    ]
   }
  },
  {
   "title": "split_first and split_last",
   "slug": "split-first",
   "summary": "Rastavljaju isečak na jedan krajnji element i sve ostale, a za prazan vraćaju None.",
   "groups": [
    "rust"
   ],
   "related": [
    "last_mut",
    "let else",
    "Recursion",
    "Slice",
    "Slice patterns",
    "split_at",
    "split_at_mut"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     73,
     97,
     105,
     106,
     107,
     108,
     109,
     115,
     120,
     122,
     213,
     241,
     255,
     256,
     291,
     300,
     309,
     316,
     321,
     322,
     355,
     416,
     434,
     491,
     494
    ]
   }
  },
  {
   "title": "split_once",
   "slug": "split-once",
   "summary": "Deli tekst na prvom razdvajaču na dva dela, ili kaže da razdvajača nema.",
   "groups": [
    "rust"
   ],
   "related": [
    "let else",
    "Recursive descent parsing",
    "split",
    "split_at",
    "str::find",
    "String",
    "strip_prefix"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     65
    ]
   }
  },
  {
   "title": "split_whitespace",
   "slug": "split-whitespace",
   "summary": "Deli tekst na reči. Više razmaka zaredom računa kao jedan, a one na krajevima preskače.",
   "groups": [
    "rust"
   ],
   "related": [
    "Grouping consecutive runs",
    "parse",
    "split",
    "str::find",
    "String",
    "Strings",
    "trim"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     58,
     151,
     434
    ]
   }
  },
  {
   "title": "Sprague-Grundy theorem",
   "serbian": "Teorema Sprag-Grandi",
   "slug": "sprag-grandi",
   "summary": "Svako stanje igre u kojoj oba igrača imaju iste poteze vredi koliko i jedna gomila kamenčića. Nezavisni delovi se zato spajaju običnim XOR-om.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Canonical form",
    "Dynamic programming",
    "Game theory",
    "Memoization",
    "Symmetry",
    "trailing_zeros and count_ones",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     294
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Square root decomposition",
   "serbian": "Podela na blokove",
   "slug": "podela-na-blokove",
   "summary": "Niz se podeli na oko √n blokova i uz svaki se čuva gotov odgovor. Pitanje uzme cele blokove, a ivice pređe element po element.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Block-wise addition",
    "Brute force",
    "chunks",
    "Fenwick tree",
    "partition_point",
    "Prefix sums",
    "Segment tree",
    "Value buckets"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     307
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Stable partition",
   "serbian": "Stabilna podela",
   "slug": "stabilna-podela",
   "summary": "Podela elemenata na dve grupe prema uslovu, tako da unutar svake ostane polazni redosled.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Appending to a list tail",
    "Dutch national flag",
    "In-place modification",
    "partition",
    "Read and write pointers",
    "retain",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     86,
     283,
     328
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Stack",
   "serbian": "Stek",
   "slug": "stek",
   "summary": "Zbirka iz koje uvek prvo izlazi ono što je poslednje ušlo. Pamti šta je započeto, a nije završeno.",
   "groups": [
    "topics",
    "structures"
   ],
   "related": [
    "Depth-first search",
    "Histogram",
    "In-place modification",
    "Monotonic stack",
    "Nearest smaller element",
    "Recursion",
    "Reversing a linked list",
    "Strings",
    "Vec",
    "VecDeque"
   ],
   "problems": {
    "topics": [
     155,
     173,
     224,
     225,
     227,
     232,
     255,
     316,
     341,
     385,
     388,
     394,
     402,
     439,
     445,
     456,
     484,
     496
    ],
    "techniques": [],
    "structures": [
     20,
     25,
     29,
     32,
     42,
     71,
     84,
     85,
     92,
     94,
     100,
     101,
     103,
     104,
     105,
     106,
     112,
     113,
     114,
     129,
     130,
     144,
     145,
     150,
     155,
     173,
     188,
     200,
     207,
     210,
     224,
     225,
     226,
     227,
     232,
     236,
     241,
     255,
     261,
     270,
     272,
     285,
     297,
     298,
     302,
     305,
     316,
     321,
     323,
     331,
     332,
     337,
     339,
     341,
     385,
     388,
     394,
     399,
     402,
     404,
     407,
     417,
     419,
     426,
     428,
     430,
     431,
     439,
     445,
     449,
     456,
     463,
     484,
     489,
     490,
     496,
     499
    ],
    "rust": []
   }
  },
  {
   "title": "Stack using a queue",
   "serbian": "Stek preko reda",
   "slug": "stek-preko-reda",
   "summary": "Red daje ono što je stiglo prvo, a stek poslednje. Ako se posle svakog upisa red okrene, vrh steka stalno stoji na čelu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "mem::swap",
    "mem::take",
    "Queue",
    "Stack",
    "Two stacks",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     225
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Staircase search",
   "serbian": "Stepeničasta pretraga",
   "slug": "stepenicasta-pretraga",
   "summary": "U tabeli čiji redovi i kolone rastu, kreni iz gornjeg desnog ugla. Svako poređenje odbaci ceo red ili celu kolonu.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Binary search on the answer",
    "Candidate elimination",
    "Grid traversal",
    "Matrix",
    "partition_point",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     74,
     240,
     373,
     378
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "State machine DP",
   "serbian": "DP sa stanjima",
   "slug": "dp-sa-stanjima",
   "summary": "Dinamičko programiranje u kom se za svaki korak pamti po jedan najbolji rezultat za svako od nekoliko stanja, na primer „drži akciju“ i „ne drži“.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "DP on trees",
    "Dynamic programming",
    "Finite automaton",
    "Greedy",
    "Kadane's algorithm",
    "Memoization",
    "Rolling array"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     122,
     123,
     152,
     188,
     213,
     256,
     265,
     276,
     309,
     376,
     487
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "step_by",
   "slug": "step-by",
   "summary": "Prolazak koji uzima svaki n-ti element, počev od prvog.",
   "groups": [
    "rust"
   ],
   "related": [
    "Array",
    "chunks",
    "chunks_exact",
    "Cycle and stride",
    "Divide and conquer",
    "enumerate"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     6,
     23,
     30,
     79,
     172,
     204,
     239,
     280,
     319,
     322,
     324,
     328,
     390,
     471
    ]
   }
  },
  {
   "title": "str::find",
   "slug": "str-find",
   "summary": "Vraća mesto prvog pojavljivanja reči, znaka ili znaka koji ispunjava uslov, ili None.",
   "groups": [
    "rust"
   ],
   "related": [
    "Knuth-Morris-Pratt",
    "Shift-And",
    "split",
    "String",
    "Strings",
    "strip_prefix",
    "trim",
    "windows"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     28,
     58,
     224,
     282,
     387,
     394,
     459,
     471
    ]
   }
  },
  {
   "title": "String",
   "slug": "string",
   "summary": "Tekst koji poseduje svoju memoriju i može da raste, za razliku od pogleda &str.",
   "groups": [
    "structures"
   ],
   "related": [
    "as_bytes",
    "char::from",
    "format!",
    "join and concat",
    "Knuth-Morris-Pratt",
    "parse",
    "push and pop",
    "repeat",
    "split",
    "str::find",
    "String::from_utf8",
    "Strings",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     5,
     6,
     7,
     8,
     9,
     12,
     13,
     14,
     17,
     20,
     22,
     28,
     30,
     32,
     38,
     43,
     49,
     51,
     58,
     60,
     65,
     67,
     68,
     71,
     72,
     76,
     87,
     91,
     93,
     97,
     100,
     115,
     125,
     131,
     132,
     139,
     140,
     151,
     161,
     165,
     166,
     168,
     171,
     179,
     187,
     193,
     195,
     205,
     208,
     211,
     212,
     214,
     224,
     227,
     241,
     242,
     246,
     247,
     248,
     249,
     257,
     266,
     267,
     269,
     271,
     273,
     282,
     290,
     291,
     293,
     294,
     297,
     299,
     301,
     306,
     316,
     320,
     331,
     345,
     358,
     383,
     385,
     386,
     387,
     388,
     389,
     392,
     394,
     395,
     401,
     402,
     405,
     408,
     409,
     411,
     412,
     415,
     418,
     420,
     422,
     423,
     424,
     425,
     428,
     434,
     438,
     439,
     443,
     449,
     451,
     459,
     466,
     467,
     468,
     471,
     472,
     481,
     482,
     483,
     484,
     488,
     499,
     500
    ],
    "rust": []
   }
  },
  {
   "title": "String::from_utf8",
   "slug": "from-utf8",
   "summary": "Pravi tekst od niza bajtova, bez kopiranja, uz proveru da su bajtovi ispravan UTF-8.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "char::from",
    "parse",
    "String",
    "Strings",
    "UTF-8",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     67,
     71,
     151,
     168,
     214,
     247,
     267,
     316,
     345,
     358,
     402,
     405,
     415,
     423,
     451,
     482
    ]
   }
  },
  {
   "title": "Strings",
   "serbian": "Tekst",
   "slug": "tekst",
   "summary": "Zadaci nad nizom znakova: traženje, poređenje, preuređivanje i čitanje.",
   "groups": [
    "topics"
   ],
   "related": [
    "Array",
    "as_bytes",
    "Edit distance",
    "Escaping",
    "Knuth-Morris-Pratt",
    "Length prefix",
    "Palindrome",
    "str::find",
    "String",
    "Subsequence and subarray",
    "Text wrapping",
    "Trie",
    "Wildcard matching"
   ],
   "problems": {
    "topics": [
     3,
     5,
     6,
     8,
     10,
     12,
     13,
     14,
     17,
     20,
     22,
     28,
     30,
     32,
     38,
     43,
     44,
     49,
     58,
     65,
     67,
     68,
     71,
     72,
     76,
     79,
     87,
     91,
     93,
     97,
     115,
     125,
     126,
     127,
     131,
     132,
     139,
     140,
     151,
     159,
     161,
     165,
     166,
     168,
     171,
     179,
     186,
     187,
     192,
     193,
     194,
     195,
     205,
     208,
     211,
     212,
     214,
     224,
     227,
     241,
     242,
     243,
     244,
     245,
     246,
     247,
     248,
     249,
     257,
     266,
     267,
     269,
     271,
     273,
     282,
     288,
     290,
     291,
     293,
     294,
     297,
     299,
     301,
     306,
     316,
     318,
     320,
     331,
     336,
     340,
     344,
     345,
     358,
     383,
     385,
     387,
     388,
     389,
     392,
     394,
     395,
     402,
     405,
     408,
     409,
     411,
     412,
     415,
     418,
     420,
     422,
     423,
     424,
     425,
     428,
     433,
     434,
     438,
     439,
     443,
     449,
     451,
     459,
     466,
     467,
     468,
     471,
     472,
     474,
     481,
     482,
     484,
     488,
     500
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "strip_prefix",
   "slug": "strip-prefix",
   "summary": "Proverava da li tekst počinje zadatim delom i, ako počinje, vraća ostatak bez njega.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "if let",
    "parse",
    "split_once",
    "String",
    "trim",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     13,
     65,
     139,
     291,
     306,
     385
    ]
   }
  },
  {
   "title": "Structural sharing",
   "serbian": "Zajednički delovi",
   "slug": "zajednicki-delovi",
   "summary": "Nova struktura se ne pravi od kopija, nego pokazuje na već postojeće delove. Štedi vreme i memoriju, ali samo dok se ništa ne menja.",
   "groups": [
    "techniques"
   ],
   "related": [
    "clone",
    "Interval DP",
    "Linked list",
    "Memoization",
    "Rc and RefCell"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     95
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Subquery",
   "serbian": "Podupit",
   "slug": "podupit",
   "summary": "SELECT u zagradi unutar drugog upita; daje jednu vrednost, spisak ili tabelu, a korelisan se računa za svaki red.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "GROUP BY and aggregates",
    "NULL in SQL",
    "Ranking",
    "Relational table",
    "Table join"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     175,
     176,
     177,
     178,
     181,
     183,
     184,
     185,
     196,
     262
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Subsequence and subarray",
   "serbian": "Podniz i neprekidan deo",
   "slug": "podniz",
   "summary": "Ono što ostane kad se iz niza ili teksta obrišu neki članovi, a ostali zadrže redosled. Ne mora da bude neprekidan.",
   "groups": [
    "topics"
   ],
   "related": [
    "Binomial coefficients",
    "Dynamic programming",
    "Edit distance",
    "Interleaving",
    "Longest increasing subsequence",
    "Rolling array",
    "Sliding window",
    "Strings",
    "Subsets",
    "Two pointers",
    "wrapping_add"
   ],
   "problems": {
    "topics": [
     115,
     187,
     209,
     300,
     316,
     321,
     325,
     327,
     334,
     363,
     376,
     392,
     402,
     413,
     444,
     446,
     456,
     466,
     467,
     491
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Subsets",
   "serbian": "Podskupovi",
   "slug": "podskupovi",
   "summary": "Svi izbori iz skupa od n elemenata, bez obzira na veličinu. Ima ih 2ⁿ, jer se za svaki element odlučuje posebno.",
   "groups": [
    "topics"
   ],
   "related": [
    "Backtracking",
    "Binomial coefficients",
    "Bitmask",
    "Combinations",
    "Doubling",
    "Gosper's hack",
    "Gray code",
    "Knapsack",
    "Skipping duplicates"
   ],
   "problems": {
    "topics": [
     78,
     90,
     320,
     330,
     368,
     465,
     473,
     494
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "sum and product",
   "slug": "sum-i-product",
   "summary": "Metode iteratora koje saberu ili pomnože sve elemente i vrate jedan broj.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_mul",
    "Factorial",
    "flat_map",
    "fold",
    "i64::from",
    "Math",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     46,
     60,
     96,
     122,
     135,
     191,
     209,
     216,
     268,
     276,
     281,
     287,
     296,
     299,
     303,
     304,
     307,
     308,
     311,
     317,
     346,
     351,
     362,
     389,
     409,
     410,
     437,
     462,
     463,
     467,
     477,
     495
    ]
   }
  },
  {
   "title": "swap and reverse",
   "slug": "swap-i-reverse",
   "summary": "Metode isečka koje premeštaju elemente u mestu: zamena dva mesta i obrtanje celog dela.",
   "groups": [
    "rust"
   ],
   "related": [
    "Heap's algorithm",
    "In-place modification",
    "Matrix transpose",
    "mem::swap",
    "rev",
    "Slice",
    "split_at_mut",
    "swap_remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     31,
     46,
     47,
     48,
     60,
     66,
     67,
     75,
     103,
     107,
     113,
     145,
     151,
     168,
     186,
     189,
     199,
     210,
     215,
     267,
     273,
     283,
     324,
     345,
     384,
     390,
     405,
     415,
     431,
     442,
     462,
     482,
     484,
     498
    ]
   }
  },
  {
   "title": "Swapping bit groups",
   "serbian": "Zamena grupa bitova",
   "slug": "zamena-grupa-bitova",
   "summary": "Susedne grupe bitova zamene mesta jednom operacijom nad celim brojem; pet takvih zamena obrne 32 bita.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary representation",
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Divide and conquer",
    "from_be_bytes and to_be_bytes",
    "rotate_left and rotate_right",
    "swap and reverse"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     190
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Swapping to the block edge",
   "serbian": "Zamena sa ivicom bloka",
   "slug": "zamena-sa-ivicom-bloka",
   "summary": "Uređen niz u kom se vrednosti menjaju samo za jedan ostaje uređen uz jednu zamenu i jednu pomerenu granicu, bez pomeranja ostalih.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BTreeSet",
    "Counting",
    "Doubly linked list",
    "Dutch national flag",
    "Grouping consecutive runs",
    "HashMap",
    "swap_remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     432
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "swap_remove",
   "slug": "swap-remove",
   "summary": "Uklanja element na datom mestu u O(1), tako što na njegovo mesto stavi poslednji.",
   "groups": [
    "rust"
   ],
   "related": [
    "Fisher-Yates shuffle",
    "In-place modification",
    "push and pop",
    "Read and write pointers",
    "retain",
    "Vec",
    "Vec::insert",
    "Vec::remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     27,
     119,
     127,
     236,
     242,
     294,
     350,
     380,
     381,
     383,
     432,
     433,
     455,
     465
    ]
   }
  },
  {
   "title": "Sweep line",
   "serbian": "Pokretna linija",
   "slug": "pokretna-linija",
   "summary": "Zamišljena linija klizi preko ose i staje samo tamo gde se nešto menja. U svakom trenutku se zna šta je presečeno.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Coordinate compression",
    "Counting",
    "Difference array",
    "flat_map",
    "Intervals",
    "Ordering",
    "Prefix maxima",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     56,
     218,
     253,
     370,
     391
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Symmetry",
   "serbian": "Simetrija",
   "slug": "simetrija",
   "summary": "Kad su dva slučaja isti do na okretanje ili zamenu, dovoljno je rešiti jedan, a drugi prepisati ili prebrojati.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Brute force",
    "Canonical form",
    "Combinations",
    "N-Queens",
    "Palindrome",
    "Pruning",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     51,
     52,
     89,
     106,
     119,
     267,
     351,
     356,
     390,
     422,
     425
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Table join",
   "serbian": "Spajanje tabela",
   "slug": "spajanje-tabela",
   "summary": "JOIN pravi parove redova iz dve tabele po uslovu, a LEFT JOIN uz to čuva i leve redove koji par nisu našli.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Databases",
    "Hash table",
    "NULL in SQL",
    "Relational table",
    "Self join",
    "Subquery"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     175,
     178,
     181,
     183,
     184,
     185,
     262
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "take",
   "slug": "take",
   "summary": "Uzmi vrednost iz promenljive, a na njenom mestu ostavi None.",
   "groups": [
    "rust"
   ],
   "related": [
    "if let",
    "Linked list",
    "mem::replace",
    "mem::swap",
    "mem::take",
    "Option<Box<T>>",
    "take_if",
    "take_while",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     19,
     21,
     23,
     24,
     25,
     61,
     82,
     83,
     86,
     92,
     95,
     108,
     109,
     114,
     138,
     143,
     147,
     148,
     156,
     203,
     206,
     214,
     237,
     284,
     328,
     341,
     355,
     369,
     373,
     426,
     430,
     445,
     450,
     464,
     481
    ]
   }
  },
  {
   "title": "take_if",
   "slug": "take-if",
   "summary": "Uzmi vrednost iz Option samo ako ispunjava uslov, a inače je ostavi gde jeste.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_mut and as_ref",
    "is_some_and and is_none_or",
    "&mut Option",
    "Option<Box<T>>",
    "take",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     82,
     83,
     203
    ]
   }
  },
  {
   "title": "take_while",
   "slug": "take-while",
   "summary": "Uzima elemente sa početka dok uslov važi i staje na prvom za koji ne važi.",
   "groups": [
    "rust"
   ],
   "related": [
    "any and all",
    "Binary search",
    "peekable",
    "scan",
    "take",
    "while let",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     14,
     44,
     58,
     85,
     161,
     172,
     204,
     235,
     254,
     279,
     282,
     336,
     359,
     361,
     368,
     373,
     394,
     402,
     419,
     443,
     485
    ]
   }
  },
  {
   "title": "Task scheduling",
   "serbian": "Raspored sa razmakom",
   "slug": "raspored-sa-razmakom",
   "summary": "Isti posao sme ponovo tek posle zadatog razmaka. Da li može, i koliko najmanje traje, određuje samo onaj posao kog ima najviše.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "Counting",
    "Greedy",
    "Pigeonhole principle",
    "Queue",
    "Round robin",
    "Simulation",
    "Sliding window",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     358
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Text wrapping",
   "serbian": "Prelamanje teksta",
   "slug": "prelamanje-teksta",
   "summary": "Kako se reči raspoređuju u redove ograničene širine, i šta se radi sa razmacima koji preostanu.",
   "groups": [
    "topics"
   ],
   "related": [
    "Dynamic programming",
    "Greedy",
    "join and concat",
    "Prefix sums",
    "split_whitespace",
    "Strings"
   ],
   "problems": {
    "topics": [
     68,
     418
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Three-color DFS",
   "serbian": "DFS sa tri boje",
   "slug": "dfs-sa-tri-boje",
   "summary": "Obilazak u dubinu u kom je svaki čvor nov, na putu ili gotov. Strelica ka čvoru koji je još na putu zatvara krug.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Depth-first search",
    "Graph",
    "Kahn's algorithm",
    "Recursion",
    "Slow and fast pointers",
    "Stack",
    "Topological sort"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     207,
     210,
     269,
     457
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "to_ascii_lowercase and eq_ignore_ascii_case",
   "slug": "to-ascii-lowercase-i-eq-ignore-ascii-case",
   "summary": "Pretvaranje engleskih slova u mala ili velika, i poređenje koje zanemaruje veličinu slova.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "is_ascii_alphanumeric",
    "String",
    "Strings"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     125,
     482,
     500
    ]
   }
  },
  {
   "title": "Topological sort",
   "serbian": "Topološko sortiranje",
   "slug": "topolosko-sortiranje",
   "summary": "Redosled stavki u kom svaka dolazi posle svih od kojih zavisi. Postoji tačno onda kad zavisnosti nemaju krug.",
   "groups": [
    "topics"
   ],
   "related": [
    "Depth-first search",
    "Directed acyclic graph",
    "Graph",
    "Kahn's algorithm",
    "Queue",
    "Repeated passes",
    "Three-color DFS"
   ],
   "problems": {
    "topics": [
     207,
     210,
     269,
     329,
     444
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "trailing_zeros and count_ones",
   "slug": "trailing-zeros-i-count-ones",
   "summary": "Broj nula na desnom kraju binarnog zapisa i broj jedinica u njemu; u maski su to najmanji element i veličina skupa.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Gosper's hack",
    "Gray code",
    "leading_zeros and ilog2",
    "Minimum remaining values",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     37,
     51,
     77,
     78,
     79,
     89,
     90,
     149,
     166,
     191,
     216,
     263,
     266,
     267,
     269,
     294,
     301,
     312,
     338,
     345,
     349,
     351,
     352,
     379,
     397,
     401,
     407,
     409,
     411,
     425,
     433,
     461,
     464,
     465,
     473,
     477,
     491
    ]
   }
  },
  {
   "title": "Tree center",
   "serbian": "Centar stabla",
   "slug": "centar-stabla",
   "summary": "Čvor od kog je najdalji čvor najbliži. Leži na sredini najdužeg puta, pa ih u svakom stablu ima jedan ili dva.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Breadth-first search",
    "Graph",
    "Leaf peeling",
    "Level-order traversal",
    "Rerooting",
    "Slow and fast pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     310
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Tree from traversals",
   "serbian": "Stablo iz obilazaka",
   "slug": "stablo-iz-obilazaka",
   "summary": "Od dva zapisa istog stabla, od kojih je jedan inorder, stablo se vraća jednoznačno. Jedan zapis daje korene, a inorder granice.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search tree",
    "Binary tree",
    "Canonical form",
    "Divide and conquer",
    "Hash table",
    "Recursion",
    "Serialization",
    "Stack",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     105,
     106,
     255,
     449
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Tree rotation",
   "serbian": "Rotacija stabla",
   "slug": "rotacija-stabla",
   "summary": "Izmena tri veze kojom dete i roditelj zamene mesta. Visina se promeni, a redosled vrednosti ostaje isti.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Balanced tree",
    "Binary search tree",
    "Binary tree",
    "Rc and RefCell",
    "take"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     108,
     109,
     426
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Tree successor",
   "serbian": "Sledbenik u stablu",
   "slug": "sledbenik-u-stablu",
   "summary": "Najmanja vrednost veća od zadate. U stablu pretrage se nalazi jednim silaskom od korena, bez steka i bez obilaska.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search",
    "Binary search tree",
    "BTreeSet",
    "impl Iterator",
    "Morris traversal",
    "partition_point",
    "Stack",
    "Tree traversal"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     173,
     272,
     285,
     450
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Tree traversal",
   "serbian": "Obilazak stabla",
   "slug": "obilazak-stabla",
   "summary": "Poseti svaki čvor tačno jednom. Redosled (pre, između, posle dece, ili po nivoima) bira se prema pitanju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Binary search tree",
    "Binary tree",
    "Bottom-up tree recursion",
    "Breadth-first search",
    "Depth-first search",
    "Level-order traversal",
    "Morris traversal",
    "Recursion",
    "Stack",
    "Tree from traversals",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     94,
     98,
     99,
     100,
     102,
     103,
     105,
     106,
     107,
     108,
     109,
     114,
     144,
     145,
     173,
     230,
     236,
     270,
     272,
     285,
     297,
     298,
     333,
     337,
     386,
     426,
     428,
     429,
     431,
     440,
     449
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Trial division",
   "serbian": "Probno deljenje",
   "slug": "probno-deljenje",
   "summary": "Delioci broja se traže isprobavanjem redom, ali samo do korena, jer svaki veći delilac ima manjeg para.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Brute force",
    "checked_mul",
    "Greatest common divisor",
    "Math",
    "Pruning",
    "Sieve"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     254,
     263,
     313,
     319,
     459,
     479,
     492
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Trie",
   "slug": "trie",
   "summary": "Stablo u kom je svaki korak jedno slovo, pa reči sa istim početkom dele isti deo puta.",
   "groups": [
    "topics",
    "techniques",
    "structures"
   ],
   "related": [
    "BTreeSet",
    "Direct addressing",
    "Hash table",
    "String",
    "Strings",
    "Vec"
   ],
   "problems": {
    "topics": [
     208,
     211,
     212,
     336,
     386,
     421,
     425,
     440,
     472
    ],
    "techniques": [
     208,
     211,
     212,
     336,
     421,
     425,
     472
    ],
    "structures": [
     14,
     139,
     208,
     211,
     212,
     336,
     421,
     425,
     440,
     472
    ],
    "rust": []
   }
  },
  {
   "title": "trim",
   "slug": "trim",
   "summary": "Skida praznine ili zadate znakove sa krajeva teksta, bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "parse",
    "Slice",
    "split_whitespace",
    "str::find",
    "String",
    "Strings",
    "strip_prefix"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     58,
     165,
     388
    ]
   }
  },
  {
   "title": "truncate",
   "slug": "truncate",
   "summary": "Skrati Vec ili String na zadatu dužinu, a zauzetu memoriju zadrži.",
   "groups": [
    "rust"
   ],
   "related": [
    "Backtracking",
    "push and pop",
    "Read and write pointers",
    "resize",
    "Root-to-leaf path",
    "splice",
    "String",
    "Vec",
    "Vec::drain",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     257,
     272,
     282,
     320,
     321,
     347,
     349,
     350,
     373,
     388,
     402,
     448,
     482
    ]
   }
  },
  {
   "title": "try_from",
   "slug": "try-from",
   "summary": "Pretvara broj u drugi tip samo ako staje, a inače vraća grešku umesto pogrešnog broja.",
   "groups": [
    "rust"
   ],
   "related": [
    "checked_mul",
    "i32::MIN and i32::MAX",
    "i64::from",
    "let else",
    "parse",
    "unsigned_abs"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     41,
     157,
     158,
     170,
     289
    ]
   }
  },
  {
   "title": "Two heaps",
   "serbian": "Dva hipa",
   "slug": "dva-hipa",
   "summary": "Podaci podeljeni na manju i veću polovinu, svaka u svom hipu, sa vrhovima okrenutim ka granici. Zna se šta je na granici, a ostatak ostaje neuređen.",
   "groups": [
    "techniques"
   ],
   "related": [
    "BinaryHeap",
    "BTreeSet",
    "Greedy",
    "Lazy deletion",
    "Median",
    "mem::replace",
    "Quickselect",
    "Reverse",
    "Two stacks"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     295,
     480
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Two pointers",
   "serbian": "Dva pokazivača",
   "slug": "dva-pokazivaca",
   "summary": "Dva indeksa se kreću kroz niz po pravilu koje svaki put bezbedno odbaci deo mogućnosti.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Brute force",
    "Dutch national flag",
    "Greedy",
    "Merging sorted arrays",
    "Prefix maxima",
    "Read and write pointers",
    "Skipping duplicates",
    "Sliding window",
    "Slow and fast pointers",
    "Sorting",
    "Staircase search",
    "Subsequence and subarray"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     1,
     4,
     9,
     11,
     15,
     16,
     18,
     26,
     27,
     38,
     42,
     44,
     75,
     76,
     80,
     88,
     92,
     125,
     134,
     143,
     151,
     160,
     165,
     167,
     170,
     228,
     234,
     243,
     244,
     245,
     246,
     253,
     259,
     272,
     279,
     283,
     325,
     327,
     344,
     345,
     349,
     350,
     356,
     360,
     363,
     383,
     392,
     408,
     410,
     436,
     443,
     446,
     454,
     455,
     462,
     475,
     481,
     493
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Two stacks",
   "serbian": "Dva steka",
   "slug": "dva-steka",
   "summary": "Red od dva steka: jedan samo prima, drugi samo daje, a presipa se tek kad drugi ostane prazan. Isti raspored daje i red koji stalno zna svoj maksimum ili NZD.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Greatest common divisor",
    "mem::take",
    "Monotonic queue",
    "Queue",
    "Sliding window",
    "Stack",
    "Stack using a queue",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     232
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Union-Find",
   "serbian": "Disjunktni skupovi",
   "slug": "disjunktni-skupovi",
   "summary": "Elementi su podeljeni u grupe koje se samo spajaju. Dve operacije, „spoji dve grupe“ i „u kojoj je grupi“, rade za skoro stalno vreme.",
   "groups": [
    "techniques",
    "structures"
   ],
   "related": [
    "Breadth-first search",
    "Depth-first search",
    "Flood fill",
    "HashMap",
    "Leaf peeling",
    "Matrix",
    "Vec",
    "Weighted Union-Find"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     128,
     130,
     200,
     261,
     305,
     323,
     399
    ],
    "structures": [
     128,
     130,
     200,
     261,
     305,
     323,
     399
    ],
    "rust": []
   }
  },
  {
   "title": "unsigned_abs",
   "slug": "unsigned-abs",
   "summary": "Apsolutna vrednost celog broja kao tip bez znaka, ispravna i za najmanji mogući broj.",
   "groups": [
    "rust"
   ],
   "related": [
    "abs_diff",
    "Bit manipulation",
    "checked_add_signed",
    "checked_mul",
    "Fast exponentiation",
    "i32::MIN and i32::MAX",
    "i64::from",
    "Math",
    "Sign as a marker",
    "try_from",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     29,
     41,
     50,
     149,
     166,
     441,
     448
    ]
   }
  },
  {
   "title": "UTF-8",
   "serbian": "Zapis UTF-8",
   "slug": "utf-8",
   "summary": "Kako se znakovi zapisuju bajtovima: jedan do četiri po znaku, a početak svakog bajta kaže koja mu je uloga.",
   "groups": [
    "topics"
   ],
   "related": [
    "as_bytes",
    "Binary representation",
    "Bit manipulation",
    "char::from",
    "Chunked reading",
    "Finite automaton",
    "Length prefix",
    "String",
    "String::from_utf8",
    "Strings"
   ],
   "problems": {
    "topics": [
     393
    ],
    "techniques": [],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Value buckets",
   "serbian": "Kante po vrednosti",
   "slug": "kante-po-vrednosti",
   "summary": "Opseg vrednosti se podeli na jednake delove, a svaki broj ide u kantu u koju pada. Bez ijednog poređenja se zna koji su brojevi blizu, a od kante se često pamti samo najmanji i najveći.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Array",
    "Counting",
    "Direct addressing",
    "div_euclid",
    "Pattern buckets",
    "Pigeonhole principle",
    "Radix sort",
    "Sorting"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     164,
     220,
     274,
     295,
     347,
     451
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Vec",
   "slug": "vec",
   "summary": "Niz koji može da raste. Podrazumevani izbor kad god treba čuvati više vrednosti.",
   "groups": [
    "structures"
   ],
   "related": [
    "Array",
    "BinaryHeap",
    "dedup",
    "enumerate",
    "last_mut",
    "push and pop",
    "retain",
    "splice",
    "Stack",
    "swap_remove",
    "VecDeque",
    "Vec::insert",
    "Vec::remove",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     1,
     2,
     4,
     10,
     11,
     15,
     16,
     17,
     18,
     19,
     20,
     21,
     22,
     23,
     24,
     25,
     26,
     27,
     30,
     31,
     32,
     33,
     34,
     35,
     37,
     38,
     39,
     40,
     41,
     42,
     43,
     44,
     45,
     46,
     47,
     48,
     49,
     51,
     52,
     53,
     54,
     55,
     56,
     57,
     58,
     59,
     60,
     61,
     62,
     63,
     64,
     66,
     67,
     68,
     70,
     71,
     72,
     73,
     74,
     75,
     76,
     77,
     78,
     79,
     80,
     81,
     83,
     84,
     85,
     86,
     87,
     88,
     89,
     90,
     91,
     92,
     93,
     95,
     96,
     97,
     100,
     101,
     102,
     103,
     105,
     106,
     107,
     108,
     109,
     110,
     111,
     112,
     113,
     114,
     115,
     117,
     118,
     119,
     120,
     121,
     122,
     123,
     124,
     125,
     126,
     129,
     131,
     133,
     134,
     135,
     136,
     137,
     138,
     139,
     140,
     147,
     148,
     149,
     150,
     151,
     152,
     153,
     154,
     155,
     156,
     157,
     158,
     161,
     162,
     163,
     164,
     165,
     166,
     167,
     168,
     169,
     170,
     172,
     173,
     174,
     179,
     186,
     187,
     188,
     189,
     198,
     199,
     200,
     203,
     204,
     205,
     206,
     207,
     208,
     209,
     210,
     211,
     212,
     213,
     214,
     215,
     216,
     217,
     218,
     219,
     220,
     221,
     224,
     227,
     228,
     229,
     230,
     232,
     234,
     235,
     236,
     238,
     239,
     240,
     241,
     242,
     243,
     244,
     245,
     247,
     249,
     250,
     251,
     252,
     253,
     254,
     255,
     256,
     257,
     259,
     260,
     261,
     264,
     265,
     267,
     268,
     271,
     273,
     274,
     275,
     277,
     279,
     280,
     281,
     282,
     283,
     284,
     286,
     287,
     288,
     293,
     294,
     295,
     296,
     300,
     301,
     302,
     303,
     304,
     305,
     306,
     307,
     308,
     309,
     310,
     311,
     312,
     313,
     314,
     315,
     316,
     317,
     318,
     319,
     320,
     321,
     322,
     323,
     324,
     325,
     327,
     328,
     329,
     330,
     332,
     334,
     335,
     336,
     338,
     339,
     340,
     341,
     343,
     344,
     345,
     346,
     347,
     348,
     349,
     350,
     352,
     353,
     354,
     355,
     356,
     359,
     360,
     361,
     362,
     363,
     364,
     366,
     368,
     370,
     373,
     376,
     377,
     378,
     379,
     380,
     381,
     382,
     383,
     384,
     385,
     386,
     388,
     389,
     390,
     391,
     392,
     393,
     394,
     396,
     398,
     399,
     401,
     402,
     403,
     404,
     405,
     406,
     407,
     408,
     410,
     411,
     412,
     413,
     414,
     415,
     416,
     417,
     418,
     419,
     420,
     421,
     422,
     423,
     425,
     426,
     427,
     429,
     430,
     432,
     433,
     435,
     436,
     437,
     438,
     439,
     442,
     443,
     444,
     445,
     446,
     447,
     448,
     452,
     453,
     454,
     455,
     456,
     457,
     458,
     459,
     460,
     462,
     463,
     464,
     465,
     466,
     469,
     471,
     472,
     473,
     474,
     475,
     478,
     480,
     481,
     482,
     484,
     485,
     486,
     487,
     488,
     489,
     490,
     491,
     492,
     493,
     494,
     495,
     496,
     497,
     498
    ],
    "rust": []
   }
  },
  {
   "title": "VecDeque",
   "slug": "vecdeque",
   "summary": "Niz kome se brzo dodaje i oduzima sa oba kraja. Uobičajen izbor za red: prvi ušao, prvi izlazi.",
   "groups": [
    "structures"
   ],
   "related": [
    "Breadth-first search",
    "push and pop",
    "Ring buffer",
    "Sliding window",
    "Stack",
    "Vec",
    "while let"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [
     45,
     102,
     103,
     104,
     107,
     108,
     116,
     127,
     130,
     132,
     133,
     143,
     146,
     158,
     225,
     239,
     272,
     281,
     297,
     314,
     346,
     353,
     358,
     359,
     362,
     365,
     375,
     379,
     428,
     429,
     431,
     433,
     499
    ],
    "rust": []
   }
  },
  {
   "title": "Vec::drain",
   "slug": "drain",
   "summary": "Vadi ceo raspon elemenata iz vektora i daje ih redom, a ostatak se pomeri i zatvori prazninu.",
   "groups": [
    "rust"
   ],
   "related": [
    "extend",
    "retain",
    "Slice",
    "splice",
    "Vec",
    "Vec::remove"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     71,
     102,
     103,
     107,
     111,
     117,
     150,
     199,
     355,
     402,
     428,
     429,
     488
    ]
   }
  },
  {
   "title": "Vec::insert",
   "slug": "vec-insert",
   "summary": "Ubacuje element na zadato mesto u Vec i pomera sve iza njega za jedno udesno.",
   "groups": [
    "rust"
   ],
   "related": [
    "partition_point",
    "push and pop",
    "Slice",
    "splice",
    "swap_remove",
    "Vec",
    "Vec::remove",
    "with_capacity"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     46,
     59,
     67,
     107,
     147,
     170,
     295,
     312,
     315,
     327,
     352,
     406,
     415,
     493
    ]
   }
  },
  {
   "title": "Vec::remove",
   "slug": "vec-remove",
   "summary": "Vadi element sa zadatog mesta i pomera sve iza njega za jedno ulevo, pa redosled ostaje isti.",
   "groups": [
    "rust"
   ],
   "related": [
    "push and pop",
    "retain",
    "Slice",
    "swap_remove",
    "Vec",
    "VecDeque",
    "Vec::drain",
    "Vec::insert"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     54,
     60,
     80,
     108,
     146,
     283,
     312,
     352,
     384,
     402
    ]
   }
  },
  {
   "title": "Weak",
   "slug": "weak",
   "summary": "Veza ka vrednosti u Rc koja ne čini vlasnika: ne drži vrednost u životu, pa krug preko nje ne zadržava memoriju.",
   "groups": [
    "rust"
   ],
   "related": [
    "borrow and borrow_mut",
    "Graph",
    "Interleaved copies",
    "Linked list",
    "Old-to-new map",
    "Rc and RefCell"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     138,
     430
    ]
   }
  },
  {
   "title": "Weighted Union-Find",
   "serbian": "Union-Find sa težinama",
   "slug": "union-find-sa-tezinama",
   "summary": "Uz vezu ka roditelju stoji i broj, pa se osim „jesu li u istoj grupi“ zna i koliko se dva elementa razlikuju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Depth-first search",
    "f64",
    "Graph",
    "HashMap",
    "Prefix sums",
    "Union-Find"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     399
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "while let",
   "slug": "while-let",
   "summary": "Petlja koja radi dok vrednost ima očekivani oblik.",
   "groups": [
    "rust"
   ],
   "related": [
    "if let",
    "Linked list",
    "peekable",
    "strip_prefix",
    "take",
    "Vec",
    "VecDeque"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     2,
     8,
     13,
     19,
     20,
     21,
     23,
     24,
     25,
     28,
     42,
     45,
     57,
     61,
     64,
     71,
     82,
     83,
     84,
     85,
     86,
     89,
     92,
     94,
     99,
     100,
     101,
     103,
     104,
     105,
     106,
     108,
     109,
     112,
     113,
     114,
     116,
     117,
     129,
     130,
     132,
     141,
     142,
     143,
     144,
     145,
     147,
     148,
     156,
     160,
     173,
     199,
     200,
     203,
     206,
     207,
     210,
     218,
     224,
     225,
     226,
     230,
     232,
     234,
     235,
     236,
     251,
     255,
     261,
     264,
     270,
     271,
     272,
     285,
     286,
     297,
     298,
     302,
     305,
     314,
     316,
     317,
     323,
     328,
     330,
     332,
     337,
     339,
     341,
     344,
     358,
     359,
     362,
     365,
     369,
     382,
     393,
     394,
     399,
     404,
     407,
     408,
     417,
     419,
     426,
     428,
     430,
     431,
     433,
     439,
     445,
     449,
     452,
     457,
     462,
     463,
     469,
     484,
     489,
     490,
     496,
     497,
     499
    ]
   }
  },
  {
   "title": "Wildcard matching",
   "serbian": "Džokeri u obrascu",
   "slug": "dzokeri-u-obrascu",
   "summary": "Znakovi koji zamenjuju druge znakove, i zašto posle neuspeha treba popraviti samo poslednju zvezdicu.",
   "groups": [
    "topics",
    "techniques"
   ],
   "related": [
    "Backtracking",
    "Dynamic programming",
    "Finite automaton",
    "Greedy",
    "Shift-And",
    "split",
    "str::find",
    "Strings"
   ],
   "problems": {
    "topics": [
     44,
     211
    ],
    "techniques": [
     193,
     408
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "Window function",
   "serbian": "Prozorska funkcija",
   "slug": "prozorska-funkcija",
   "summary": "Računa vrednost iz više redova, a svaki red ostaje u rezultatu; OVER kaže koji se redovi gledaju i kojim redom.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Adjacent rows",
    "Databases",
    "GROUP BY and aggregates",
    "Prefix sums",
    "Ranking",
    "Sorting",
    "Subquery"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     176,
     177,
     178,
     180,
     182,
     184,
     185,
     196,
     197
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "windows",
   "slug": "windows",
   "summary": "Svi uzastopni delovi isečka zadate dužine, sa preklapanjem i bez kopiranja.",
   "groups": [
    "rust"
   ],
   "related": [
    "as_bytes",
    "chunk_by",
    "chunks_exact",
    "position",
    "rposition",
    "Slice",
    "Sliding window",
    "zip"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     28,
     30,
     31,
     80,
     98,
     114,
     117,
     118,
     120,
     121,
     122,
     135,
     156,
     162,
     164,
     217,
     219,
     223,
     239,
     249,
     252,
     269,
     293,
     376,
     402,
     413,
     419,
     438,
     442,
     444,
     463,
     480,
     484,
     495
    ]
   }
  },
  {
   "title": "with_capacity",
   "slug": "with-capacity",
   "summary": "Zauzmi dovoljno memorije odmah, da zbirka ne bi morala da raste usput.",
   "groups": [
    "rust"
   ],
   "related": [
    "extend",
    "HashMap",
    "Vec"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     1,
     6,
     17,
     22,
     23,
     25,
     38,
     43,
     46,
     54,
     57,
     60,
     66,
     67,
     68,
     71,
     77,
     78,
     84,
     85,
     89,
     90,
     92,
     93,
     102,
     103,
     105,
     106,
     107,
     109,
     118,
     128,
     133,
     136,
     139,
     140,
     150,
     151,
     168,
     169,
     186,
     188,
     209,
     210,
     214,
     217,
     219,
     220,
     238,
     239,
     246,
     247,
     249,
     254,
     259,
     260,
     264,
     267,
     271,
     272,
     273,
     281,
     283,
     286,
     293,
     300,
     301,
     303,
     304,
     305,
     307,
     308,
     310,
     313,
     314,
     316,
     317,
     320,
     321,
     325,
     329,
     338,
     346,
     354,
     358,
     360,
     363,
     370,
     386,
     391,
     402,
     405,
     406,
     408,
     412,
     415,
     417,
     429,
     431,
     437,
     446,
     447,
     451,
     454,
     459,
     460,
     465,
     466,
     480,
     484,
     492,
     494,
     496,
     498,
     499
    ]
   }
  },
  {
   "title": "wrapping_add",
   "slug": "wrapping-add",
   "summary": "Sabiranje koje namerno zadrži samo onoliko bitova koliko staje u tip, umesto da prekine program.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bit manipulation",
    "checked_add_signed",
    "checked_mul",
    "get",
    "Myers' bit-parallel algorithm",
    "Rolling hash",
    "saturating_mul",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     63,
     72,
     79,
     91,
     115,
     130,
     191,
     212,
     215,
     238,
     241,
     302,
     305,
     306,
     317,
     329,
     377,
     380,
     382,
     384,
     398,
     407,
     417,
     419,
     447,
     453,
     462,
     463,
     477,
     478,
     490,
     497,
     499
    ]
   }
  },
  {
   "title": "wrapping_neg",
   "slug": "wrapping-neg",
   "summary": "Promena znaka koja za najmanji broj vraća njega samog umesto da prekine program; postoji i za tipove bez znaka.",
   "groups": [
    "rust"
   ],
   "related": [
    "Bit manipulation",
    "Clearing the lowest set bit",
    "i32::MIN and i32::MAX",
    "trailing_zeros and count_ones",
    "unsigned_abs",
    "wrapping_add",
    "XOR"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     260,
     301,
     307,
     308,
     315,
     327,
     351,
     354,
     370,
     380,
     382,
     398,
     411,
     493,
     497
    ]
   }
  },
  {
   "title": "XOR",
   "slug": "xor",
   "summary": "Isključivo ili: bit je 1 kad su dva bita različita. Broj sam sa sobom daje nulu, pa se parovi poništavaju.",
   "groups": [
    "techniques"
   ],
   "related": [
    "Bit manipulation",
    "Bitmask",
    "Bit shifts",
    "Counting bits by position",
    "Finite automaton",
    "fold",
    "Gray code",
    "Parity",
    "Sprague-Grundy theorem",
    "wrapping_neg"
   ],
   "problems": {
    "topics": [],
    "techniques": [
     136,
     137,
     201,
     260,
     261,
     266,
     268,
     294,
     310,
     352,
     371,
     389,
     409,
     433,
     461,
     476,
     477
    ],
    "structures": [],
    "rust": []
   }
  },
  {
   "title": "zip",
   "slug": "zip",
   "summary": "Spaja dva iteratora u parove i staje čim se kraći potroši.",
   "groups": [
    "rust"
   ],
   "related": [
    "chain",
    "cycle",
    "enumerate",
    "take_while",
    "Two pointers"
   ],
   "problems": {
    "topics": [],
    "techniques": [],
    "structures": [],
    "rust": [
     14,
     26,
     32,
     42,
     43,
     44,
     48,
     49,
     56,
     63,
     73,
     79,
     84,
     85,
     87,
     120,
     127,
     134,
     152,
     161,
     174,
     188,
     205,
     209,
     211,
     212,
     219,
     221,
     235,
     238,
     239,
     241,
     242,
     249,
     253,
     268,
     269,
     280,
     286,
     290,
     296,
     299,
     300,
     304,
     308,
     311,
     313,
     315,
     317,
     322,
     324,
     325,
     334,
     336,
     338,
     349,
     354,
     356,
     358,
     361,
     363,
     389,
     399,
     405,
     408,
     411,
     412,
     416,
     419,
     422,
     423,
     424,
     425,
     433,
     434,
     435,
     436,
     438,
     443,
     444,
     446,
     447,
     448,
     456,
     463,
     471,
     474,
     480,
     481,
     484,
     487,
     493,
     494,
     496
    ]
   }
  }
 ],
 "difficulty": [
  "Lako",
  "Srednje",
  "Teško"
 ],
 "complexity": [
  "O(1)",
  "O(σ)",
  "O(log log n)",
  "O(log w)",
  "O(log min(m, n))",
  "O(log(m + n))",
  "O(log(m · n))",
  "O(log n)",
  "O(log² n)",
  "O(log m · log n)",
  "O(√n)",
  "O(√R)",
  "O(n^0,69)",
  "O(h)",
  "O(d)",
  "O(D)",
  "O(k)",
  "O(h + k)",
  "O(min(m, n))",
  "O(min(k, n/2))",
  "O(m)",
  "O(m + log n)",
  "O(w)",
  "O(n)",
  "O(N)",
  "O(L)",
  "O(n · α(n))",
  "O(n · ω(n))",
  "O(n · 26)",
  "O(max(m, n))",
  "O(m log(1 + n/m))",
  "O(m + n)",
  "O(D + n)",
  "O(n + k)",
  "O(n + e)",
  "O(n + e · α(n))",
  "O(n + h)",
  "O(R)",
  "O(n + R)",
  "O(n + L)",
  "O(d + L)",
  "O(n + q)",
  "O((n + q) · α(n))",
  "O(n + d log d)",
  "O(n + k log k)",
  "O(n + m log n)",
  "O(m + n log n)",
  "O(n log σ)",
  "O(n log k)",
  "O(n log log n)",
  "O(n log n)",
  "O((n + k) log n)",
  "O(n log C)",
  "O(n log W)",
  "O(k log n)",
  "O(k log k)",
  "O(k log k + k log W)",
  "O(R + n log R)",
  "O(R + n log(n · R))",
  "O(m log n)",
  "O(min(m, n) · log max(m, n))",
  "O(L log n)",
  "O(m log n + n log m)",
  "O((m + n) log n)",
  "O((m + n) log(m + n))",
  "O((m + n) log((m + n) · C))",
  "O(R log n)",
  "O(R · log² n)",
  "O(n · min(k, n/2))",
  "O(k · n)",
  "O(n · L / 64)",
  "O(n + d · L)",
  "O(n · L)",
  "O(n · (n + L))",
  "O(R · L)",
  "O(n · w)",
  "O((m + n) · w)",
  "O(n log n + n · w)",
  "O(n · q)",
  "O(n · L²)",
  "O(R · L²)",
  "O(D + n · L)",
  "O(n log n + D · L)",
  "O(n · (L + r))",
  "O(n · d(n))",
  "O(n√n)",
  "O(n^1,59)",
  "O(m · n / 64)",
  "O(k · n log k)",
  "O(k · n log n)",
  "O(k · n log(k · n))",
  "O(n · d)",
  "O(n · h)",
  "O(h²)",
  "O(n + h · K)",
  "O(m · n)",
  "O((m + log n) · n)",
  "O(m + n + k · min(m, n))",
  "O(m · n + q)",
  "O(m · n + m log K)",
  "O(m · n + H)",
  "O(m · n + m · q)",
  "O(D + n · L²)",
  "O(D · L²)",
  "O(n log n + D · L²)",
  "O(n · m · L)",
  "O(m · n · α(n))",
  "O(m · n + k · α(m · n))",
  "O(m · n · α(m · n))",
  "O(m · n + k log k)",
  "O(m · n log m)",
  "O(m · n log(m · n))",
  "O(m · n · log H)",
  "O(n · (n + e))",
  "O(n log n + k²)",
  "O(n²)",
  "O(N + n²)",
  "O(m · n + n²)",
  "O(n² + m)",
  "O(n² + q)",
  "O(L²)",
  "O(m · n²)",
  "O(m · n · q)",
  "O(k²)",
  "O(k · n² / 64)",
  "O(k · n²)",
  "O(n · k²)",
  "O(n² · L)",
  "O(N²)",
  "O(m²)",
  "O(m · n · min(m, n))",
  "O(m · n · min(m, n)²)",
  "O(m · n · min(m, n)³)",
  "O(k · m · n)",
  "O(m² · n)",
  "O(m² · n + K)",
  "O(m · n · (m + n))",
  "O(H · m · n)",
  "O(n² log n)",
  "O(n² log C)",
  "O(n² · r)",
  "O(n³)",
  "O(n³ + q)",
  "O(n³ log n)",
  "O(m² · n log n)",
  "O(k · (m + n + k²))",
  "O(m² · n²)",
  "O(m² · n² log(m · n))",
  "O(n⁴ / 64)",
  "O(n⁴)",
  "O(m³ · n³)",
  "O(n⁹)",
  "O(1,3ⁿ)",
  "O(1,45ⁿ)",
  "O(1,6ⁿ)",
  "O(n · 1,6ⁿ)",
  "O(1,76ⁿ)",
  "O(K)",
  "O(n · h · K)",
  "O(h · D)",
  "O(k · K)",
  "O(√n + K · D)",
  "O(K · √n)",
  "O(n · K / 64)",
  "O(n · K)",
  "O(n · d · K)",
  "O(n² · K)",
  "O(m · n · K)",
  "O(n + m · K)",
  "O(n · D)",
  "O(P · d)",
  "O(P · m²)",
  "O(n · L + P · L)",
  "O(n · L² + P · L)",
  "O((n + P) · L log n)",
  "O(P · n · L)",
  "O(2ᵈ)",
  "O(2ⁿ / 64)",
  "O(2ⁿ)",
  "O(2ᵏ)",
  "O(bᵈ)",
  "O(2ⁿ + k · K)",
  "O(2ⁿ + n · K)",
  "O(2ⁿ + s²)",
  "O(2ᵐ⁺ⁿ)",
  "O(2,52ⁿ)",
  "O(n · (2,52ⁿ + K))",
  "O(3ⁿ)",
  "O(10^(n/2))",
  "O(kⁿ)",
  "O(3ᵐ⁺ⁿ)",
  "O(5ⁿ)",
  "O(m · 2ⁿ)",
  "O(k · 2ᵏ)",
  "O(k² · 2ᵏ)",
  "O(n · 2ⁿ / 64)",
  "O(n · 2ⁿ)",
  "O(m · n · 2ⁿ)",
  "O(n² · 2ⁿ)",
  "O(n · 5^(n/2))",
  "O(m · n · 3ᵏ)",
  "O(m · n · 3^L)",
  "O(m · n · 3^L · L)",
  "O(R · m · n · 3^L)",
  "O(Cₙ)",
  "O(n · Cₙ)",
  "O(4ⁿ)",
  "O(4ⁿ + n · K)",
  "O(n · 4ⁿ)",
  "O(8ⁿ)",
  "O(9ᵐ)",
  "O(10ⁿ)",
  "O(100ⁿ)",
  "O(k · nᵏ⁻¹)",
  "O(nᵏ)",
  "O(k · nᵏ)",
  "O(k · nᵏ⁺¹)",
  "O(k · nᵏ⁺²)",
  "O(h · nʰ)",
  "O(n!!)",
  "O(n!)",
  "O(k · k!)",
  "O(n · n!)",
  "O(n! · n)",
  "O(n² · n!)"
 ]
};
