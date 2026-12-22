/// Porudžbina bez obrasca: svaki dodatak je jedna zastavica.
#[derive(Default)]
pub struct Order {
    pub price: u32,
    pub discount: bool,
    pub coupon: bool,
    pub delivery: bool,
}

impl Order {
    /// Uključuje dodatke sa spiska. Zastavica pamti samo „ima“ ili
    /// „nema“: ni redosled ni broj ponavljanja nemaju gde da stanu.
    pub fn new(price: u32, extras: &[&str]) -> Order {
        let mut order = Order {
            price,
            ..Order::default()
        };
        for &extra in extras {
            match extra {
                "popust" => order.discount = true,
                "kupon" => order.coupon = true,
                "dostava" => order.delivery = true,
                _ => {}
            }
        }
        order
    }

    /// Redosled računanja je zakucan ovde, isti za svaku porudžbinu.
    pub fn amount(&self) -> u32 {
        let mut sum = self.price;
        if self.discount {
            sum -= sum / 10;
        }
        if self.coupon {
            sum = sum.saturating_sub(200);
        }
        if self.delivery {
            sum += 300;
        }
        sum
    }
}
