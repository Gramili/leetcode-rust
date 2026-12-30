//! Po gramatici: izraz je jedan znak, ili uslov sa dva manja izraza.

pub fn parse_ternary(expression: String) -> String {
    /// Pročita jedan ceo izraz od mesta `at` i vrati njegovu vrednost.
    fn value(bytes: &[u8], at: &mut usize) -> u8 {
        let first = bytes[*at];
        *at += 1;
        // iza znaka je dvotačka ili kraj: to je bio ceo izraz
        if bytes.get(*at) != Some(&b'?') {
            return first;
        }
        // preko znaka pitanja, pa prva grana, pa preko dvotačke
        *at += 1;
        let yes = value(bytes, at);
        *at += 1;
        // druga grana mora da se pročita i kad se ne uzima, da bi
        // pozivalac znao gde se ovaj izraz završio
        let no = value(bytes, at);
        if first == b'T' { yes } else { no }
    }
    char::from(value(expression.as_bytes(), &mut 0)).to_string()
}
