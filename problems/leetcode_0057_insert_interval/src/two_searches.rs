//! Dve binarne pretrage nađu deo koji se spaja, a splice ga zameni novim.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn insert(mut intervals: Vec<Vec<i32>>, mut new_interval: Vec<i32>) -> Vec<Vec<i32>> {
    // Koliko se njih završava pre početka novog? Ti ostaju levo.
    let from = intervals.partition_point(|it| it[1] < new_interval[0]);
    // Koliko ih počinje najkasnije na kraju novog? Iza njih su desni.
    let to = intervals.partition_point(|it| it[0] <= new_interval[1]);

    // Od from do to su svi koji dodiruju nov. Bitna su samo dva krajnja:
    // prvi od njih ima najmanji početak, a poslednji najveći kraj.
    if from < to {
        new_interval[0] = new_interval[0].min(intervals[from][0]);
        new_interval[1] = new_interval[1].max(intervals[to - 1][1]);
    }

    // Ceo taj deo zameni jednim; kad je prazan, ovo je obično umetanje.
    intervals.splice(from..to, [new_interval]);
    intervals
}
