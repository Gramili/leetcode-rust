//! K-ti element: odbacuj sa početka delove koji su sigurno ispred sredine.
//! Vreme O(log(m + n)), dodatna memorija O(1).

pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {
    /// Skida najmanji preostali broj sa početka jednog od dva isečka.
    /// Oznaka 'a kaže da oba gledaju u podatke koji jednako dugo žive,
    /// pa source sme da bude bilo koji od njih.
    fn take_smallest<'a>(a: &mut &'a [i32], b: &mut &'a [i32]) -> i32 {
        let from_a = !a.is_empty() && (b.is_empty() || a[0] <= b[0]);
        let source = if from_a { a } else { b };
        let smallest = source[0];
        *source = &source[1..];
        smallest
    }

    let total = nums1.len() + nums2.len();

    // Isečci su samo pogledi: skraćivanje ne briše i ne pomera brojeve.
    let (mut a, mut b) = (&nums1[..], &nums2[..]);

    // Toliko najmanjih brojeva treba odbaciti da sredina dođe na početak.
    let mut skip = (total - 1) / 2;

    while skip > 0 {
        // Pola od traženog broja iz svakog niza, ili koliko ih ima.
        let half = skip.div_ceil(2);
        let from_a = half.min(a.len());
        let from_b = half.min(b.len());

        // Kad je jedan niz potrošen, sve preostalo se odbacuje iz drugog.
        // Inače: deo čiji je poslednji broj manji sigurno je pre sredine.
        if from_b == 0 {
            a = &a[skip..];
            skip = 0;
        } else if from_a == 0 {
            b = &b[skip..];
            skip = 0;
        } else if a[from_a - 1] <= b[from_b - 1] {
            a = &a[from_a..];
            skip -= from_a;
        } else {
            b = &b[from_b..];
            skip -= from_b;
        }
    }

    // Sada je srednji broj najmanji od svih preostalih.
    let middle = f64::from(take_smallest(&mut a, &mut b));
    if total % 2 == 1 {
        return middle;
    }
    // Kod parnog broja treba i onaj neposredno posle njega.
    (middle + f64::from(take_smallest(&mut a, &mut b))) / 2.0
}
