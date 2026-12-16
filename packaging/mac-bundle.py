"""Personaliza los metadatos del bundle oficial de Electron."""
import plistlib
import sys
from pathlib import Path

bundle, version, icon = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
root = bundle / "Contents"
file = root / "Info.plist"
info = plistlib.loads(file.read_bytes())
(old := root / "MacOS" / info["CFBundleExecutable"]).rename(old.with_name("One Browser"))
(root / "Resources" / "OneBrowser.icns").write_bytes(icon.read_bytes())
info.update(CFBundleName="One Browser", CFBundleDisplayName="One Browser",
            CFBundleExecutable="One Browser", CFBundleIdentifier="com.ione.onebrowser",
            CFBundleIconFile="OneBrowser.icns", CFBundleShortVersionString=version,
            CFBundleVersion=version, LSMinimumSystemVersion="13.0",
            LSApplicationCategoryType="public.app-category.utilities",
            NSCameraUsageDescription="Permite usar la cámara en sitios que autorices.",
            NSMicrophoneUsageDescription="Permite usar el micrófono en sitios que autorices.",
            CFBundleURLTypes=[{"CFBundleURLName": "com.ione.onebrowser.web",
                               "CFBundleTypeRole": "Viewer", "CFBundleURLSchemes": ["http", "https"]}],
            CFBundleDocumentTypes=[{"CFBundleTypeName": "Documentos web",
                                    "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Default",
                                    "LSItemContentTypes": ["public.html", "public.xhtml"]},
                                   {"CFBundleTypeName": "Documentos PDF",
                                    "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
                                    "LSItemContentTypes": ["com.adobe.pdf"]}])
file.write_bytes(plistlib.dumps(info, sort_keys=False))
for helper in (root / "Frameworks").glob("*.app"):
    metadata = helper / "Contents" / "Info.plist"
    values = plistlib.loads(metadata.read_bytes())
    original = values["CFBundleIdentifier"]
    suffix = original.split(".helper", 1)[-1] if ".helper" in original else ""
    values.update(CFBundleIdentifier="com.ione.onebrowser.helper" + suffix,
                  CFBundleShortVersionString=version, CFBundleVersion=version)
    metadata.write_bytes(plistlib.dumps(values, sort_keys=False))
