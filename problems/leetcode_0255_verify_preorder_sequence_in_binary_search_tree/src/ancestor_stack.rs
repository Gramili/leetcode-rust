//! Stek predaka: na steku su oni čije desno podstablo još nije počelo.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

pub fn verify_preorder(preorder: Vec<i32>) -> bool {
    // Od dna ka vrhu vrednosti opadaju: svaki je u levoj strani onog ispod.
    let mut stack: Vec<i32> = Vec::new();
    // Poslednji čvor od kog se otišlo desno. Manje od njega više ne sme.
    let mut low = i32::MIN;

    for x in preorder {
        if x < low {
            return false;
        }
        // Veći broj od vrha znači da je leva strana vrha gotova.
        while let Some(&top) = stack.last() {
            if top > x {
                break;
            }
            // Skinuti rastu, pa ostaje najveći: x mu je u desnoj strani.
            low = top;
            stack.pop();
        }
        // Sve što sledi može da bude levo od x.
        stack.push(x);
    }
    true
}
