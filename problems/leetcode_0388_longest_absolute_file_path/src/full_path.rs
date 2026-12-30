//! Ceo put kao tekst: imena otvorenih foldera, i za svaki fajl spojen put.
//! Vreme O(n²), dodatna memorija O(n).

pub fn length_longest_path(input: String) -> i32 {
    // Imena na putu do tekućeg reda, od korena naniže.
    let mut names: Vec<&str> = Vec::new();
    let mut longest = 0;
    for line in input.split('\n') {
        // Koliko je tabulatora skinuto, tolika je dubina.
        let name = line.trim_start_matches('\t');
        let depth = line.len() - name.len();
        // Zadrži samo pretke; sve dublje pripada nekom ranijem redu.
        names.truncate(depth);
        names.push(name);
        // Tačku ima samo fajl. Folder sam po sebi nije odgovor.
        if name.contains('.') {
            let path = names.join("/");
            longest = longest.max(path.len());
        }
    }
    longest as i32
}
