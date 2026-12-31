// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boundary": "/// Jedan red za tablu, od najviše `max` bajtova.\npub fn cut(text: &str, max: usize) -> &str {\n    // Najdalja granica znaka koja nije iza `max`.\n    // Za kraći tekst to je njegov kraj, pa `if` ne treba.\n    let end = text.floor_char_boundary(max);\n    &text[..end]\n}\n\npub fn rows<'a>(names: &[&'a str], max: usize) -> Vec<&'a str> {\n    names.iter().map(|name| cut(name, max)).collect()\n}\n",
  "by_byte": "/// Jedan red za tablu, od najviše `max` bajtova.\npub fn cut(text: &str, max: usize) -> &str {\n    if text.len() <= max {\n        return text;\n    }\n    // Broj je tačan, ali niko ne pita šta stoji na tom mestu.\n    &text[..max]\n}\n\npub fn rows<'a>(names: &[&'a str], max: usize) -> Vec<&'a str> {\n    names.iter().map(|name| cut(name, max)).collect()\n}\n",
  "by_count": "/// Jedan red za tablu, od najviše `max` znakova.\npub fn cut(text: &str, max: usize) -> String {\n    // Ceo znak po znak, pa rez ne može da padne u sredinu.\n    text.chars().take(max).collect()\n}\n\npub fn rows(names: &[&str], max: usize) -> Vec<String> {\n    names.iter().map(|name| cut(name, max)).collect()\n}\n"
 },
 "bench": {},
 "concepts": []
};
