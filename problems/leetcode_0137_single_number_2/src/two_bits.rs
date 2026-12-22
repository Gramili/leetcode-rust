//! Brojač po modulu 3 za sva 32 mesta odjednom: dva broja čuvaju po jedan
//! bit stanja 0, 1 ili 2 za svako mesto.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn single_number(nums: Vec<i32>) -> i32 {
    // Na svakom mestu: (twos, ones) = (0, 0), (0, 1) ili (1, 0) znači
    // da je jedinica na tom mestu viđena 0, 1 ili 2 puta, po modulu 3.
    let (mut ones, mut twos) = (0, 0);
    for x in nums {
        // Bit ide u `ones` ako ga tamo nije bilo i nije već u `twos`.
        ones = (ones ^ x) & !twos;
        // Bit ide u `twos` ako ga nije bilo, a upravo je izašao iz `ones`.
        twos = (twos ^ x) & !ones;
    }
    // Usamljen broj je ostavio svaki svoj bit u stanju 1.
    ones
}
