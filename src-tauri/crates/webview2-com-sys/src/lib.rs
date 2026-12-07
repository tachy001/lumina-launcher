#![allow(
    non_snake_case,
    non_upper_case_globals,
    non_camel_case_types,
    dead_code,
    unused_imports,
    clippy::all
)]

#[allow(
    non_snake_case,
    non_upper_case_globals,
    non_camel_case_types,
    dead_code,
    clippy::all
)]
#[cfg(not(target_env = "msvc"))]
pub(crate) mod embedded_loader {
    use std::os::windows::ffi::OsStrExt;
    use std::path::PathBuf;
    use std::sync::OnceLock;

    #[cfg(target_arch = "x86_64")]
    const EMBEDDED_DLL: &[u8] = include_bytes!("../x64/WebView2Loader.dll");
    #[cfg(target_arch = "x86_64")]
    const ARCH_TAG: &str = "x64";

    #[cfg(target_arch = "x86")]
    const EMBEDDED_DLL: &[u8] = include_bytes!("../x86/WebView2Loader.dll");
    #[cfg(target_arch = "x86")]
    const ARCH_TAG: &str = "x86";

    #[cfg(target_arch = "aarch64")]
    const EMBEDDED_DLL: &[u8] = include_bytes!("../arm64/WebView2Loader.dll");
    #[cfg(target_arch = "aarch64")]
    const ARCH_TAG: &str = "arm64";

    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn LoadLibraryW(lpLibFileName: *const u16) -> usize;
        fn GetProcAddress(hModule: usize, lpProcName: *const u8) -> usize;
    }

    fn load_library_path(path: &std::path::Path) -> usize {
        let wide: Vec<u16> = path
            .as_os_str()
            .encode_wide()
            .chain(std::iter::once(0))
            .collect();
        unsafe { LoadLibraryW(wide.as_ptr()) }
    }

    fn module_handle() -> usize {
        static MODULE: OnceLock<usize> = OnceLock::new();
        *MODULE.get_or_init(|| {
            let dir = std::env::var_os("LOCALAPPDATA")
                .map(|d| PathBuf::from(d).join("LuminaLauncher").join("runtime"))
                .unwrap_or_else(|| std::env::temp_dir().join("lumina-webview2"));
            let _ = std::fs::create_dir_all(&dir);

            let target = dir.join(format!("WebView2Loader-0.39.1-{ARCH_TAG}.dll"));
            let mut load_path = target.clone();

            let needs_write = match std::fs::metadata(&target) {
                Ok(meta) => meta.len() != EMBEDDED_DLL.len() as u64,
                Err(_) => true,
            };

            if needs_write {
                let tmp = dir.join(format!(
                    "WebView2Loader-0.39.1-{ARCH_TAG}.{}.tmp",
                    std::process::id()
                ));
                if std::fs::write(&tmp, EMBEDDED_DLL).is_ok() {
                    if std::fs::rename(&tmp, &target).is_err() {
                        let target_ok = std::fs::metadata(&target)
                            .map(|m| m.len() == EMBEDDED_DLL.len() as u64)
                            .unwrap_or(false);
                        if !target_ok {
                            load_path = tmp.clone();
                        } else {
                            let _ = std::fs::remove_file(&tmp);
                        }
                    }
                }
            }

            let hmod = load_library_path(&load_path);
            if hmod != 0 {
                return hmod;
            }

            let fallback: Vec<u16> = "WebView2Loader.dll\0".encode_utf16().collect();
            unsafe { LoadLibraryW(fallback.as_ptr()) }
        })
    }

    pub(crate) fn resolve(symbol_nul: &str) -> usize {
        let hmod = module_handle();
        if hmod == 0 {
            return 0;
        }
        unsafe { GetProcAddress(hmod, symbol_nul.as_ptr()) }
    }
}

pub mod Microsoft {
    pub mod Web {
        pub mod WebView2 {
            pub mod Win32 {
                mod windows_core {
                    #[cfg(target_env = "msvc")]
                    macro_rules! link_webview2 {
                        ($library:literal $abi:literal fn $($function:tt)*) => (
                            #[link(name = "WebView2LoaderStatic", kind = "static")]
                            extern $abi {
                                pub fn $($function)*;
                            }
                        )
                    }

                    #[cfg(not(target_env = "msvc"))]
                    macro_rules! link_webview2 {
                        ($library:literal $abi:literal fn $name:ident($($arg:ident : $ty:ty),* $(,)?) -> $ret:ty) => (
                            #[allow(non_snake_case)]
                            pub unsafe fn $name($($arg: $ty),*) -> $ret {
                                static PROC: ::std::sync::OnceLock<usize> = ::std::sync::OnceLock::new();
                                let addr = *PROC.get_or_init(|| {
                                    crate::embedded_loader::resolve(concat!(stringify!($name), "\0"))
                                });
                                if addr == 0 {
                                    return windows_core::HRESULT(0x8007007Eu32 as i32);
                                }
                                let f: unsafe extern $abi fn($($ty),*) -> $ret =
                                    unsafe { ::core::mem::transmute(addr as *const ()) };
                                unsafe { f($($arg),*) }
                            }
                        )
                    }

                    pub(crate) use ::windows_core::*;
                    pub(crate) use link_webview2 as link;
                }

                include!("bindings.rs");
            }
        }
    }
}

pub mod declared_interfaces;

#[cfg(test)]
mod test {
    use windows_core::w;

    use crate::Microsoft::Web::WebView2::Win32::*;

    #[test]
    fn compare_eq() {
        let mut result = 1;
        unsafe { CompareBrowserVersions(w!("1.0.0"), w!("1.0.0"), &mut result) }.unwrap();
        assert_eq!(0, result);
    }

    #[test]
    fn compare_lt() {
        let mut result = 0;
        unsafe { CompareBrowserVersions(w!("1.0.0"), w!("1.0.1"), &mut result) }.unwrap();
        assert_eq!(-1, result);
    }

    #[test]
    fn compare_gt() {
        let mut result = 0;
        unsafe { CompareBrowserVersions(w!("2.0.0"), w!("1.0.1"), &mut result) }.unwrap();
        assert_eq!(1, result);
    }
}
