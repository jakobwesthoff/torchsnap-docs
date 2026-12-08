// The gadget's own names in the examples of the exports page.

pub use std::time::Duration;

pub use serde::{Deserialize, Serialize};

pub struct ThisGadget {
    pub polling: bool,
    pub history_enabled: bool,
}

#[derive(Clone)]
pub enum Command {
    Poll,
}
