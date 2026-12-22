//! Stek u samom nizu: pročitana mesta sa početka služe kao stek predaka.
//! Vreme O(n), dodatna memorija O(1), a ulazni niz se prepisuje.

pub fn verify_preorder(mut preorder: Vec<i32>) -> bool {
    // Prvih `size` mesta u nizu je stek, a vrh je na mestu size - 1.
    let mut size = 0;
    // Poslednji čvor od kog se otišlo desno. Manje od njega više ne sme.
    let mut low = i32::MIN;

    for i in 0..preorder.len() {
        // Broj se prvo pročita, jer se njegovo mesto možda odmah prepiše.
        let x = preorder[i];
        if x < low {
            return false;
        }
        // Skidanje ne briše ništa, samo skrati stek.
        while size > 0 && preorder[size - 1] < x {
            size -= 1;
            low = preorder[size];
        }
        // Pre broja x ih je na steku najviše i, pa se ovim nikad ne
        // prepisuje nešto što još nije pročitano.
        preorder[size] = x;
        size += 1;
    }
    true
}
