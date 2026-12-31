// The gadget's own names in the examples of the imports page. The variables
// they read are in `development__interfaces__imports.locals`.

pub use std::time::Duration;
pub use torchsnap_gadget_sdk::prelude::*;
pub use torchsnap_gadget_sdk::sql_storage::{BeginMode, SqlError, SqlHandle, SqlValue};
pub use torchsnap_gadget_sdk::system_actions::SystemAction;

pub struct ThisGadget;

impl ThisGadget {
    pub fn remember(&mut self, text: String) {}
}

#[derive(Clone)]
pub enum Command {
    Settled(String),
    Copy(String),
}

pub struct PhotoView;

#[derive(serde::Serialize, serde::Deserialize)]
pub enum PhotoMsg {
    PreviewStored(String),
}

impl View for PhotoView {
    const NAME: &'static str = "photo";
    type Context = ThisGadget;
    type Msg = PhotoMsg;

    fn open(_: &ThisGadget, _: OpenRequest) -> Result<(Self, Cmd<PhotoMsg>), String> {
        Ok((Self, Cmd::none()))
    }

    fn update(&mut self, _: &ThisGadget, _: Event<PhotoMsg>) -> Cmd<PhotoMsg> {
        Cmd::none()
    }

    fn view(&self) -> ui::Primitive<PhotoMsg> {
        ui::spacer()
    }
}

pub struct Entry {
    pub term: String,
    pub translation: String,
}

pub fn generate_petnames(count: usize) -> Vec<String> {
    vec![String::new(); count]
}
