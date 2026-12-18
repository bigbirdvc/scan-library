# Slice

[Open the imaging library](https://bigbirdvc.github.io/scan-library/)

The viewer displays the three 2026 exams. The public repository still contains all eight exams. All files are accessible without a login, including original medical records that may contain personal information.

Select an exam, then drag the slider, use the arrow keys, or enter an image number. Play steps through images automatically. The series menu narrows the selection. **Copy image link** points to the selected image in the full exam.

**JPEG** and **DICOM** download the displayed preview and its matching original. **Exam files** lists all files, including reports and DICOM objects without a JPEG. **Download ZIP** assembles a complete, unencrypted exam in the browser. Allow enough memory for the archive, especially on a phone.

## Implementation

Static HTML, CSS and JavaScript. Serve the repository root over HTTPS or localhost in a current browser supporting Web Crypto and raw deflate decompression. Each numbered directory contains grouped previews and ZIP parts. The manifest maps images in series and instance order to byte offsets, filenames and SHA-256 checksums for the ZIP parts. No third-party scripts are loaded.

This viewer displays exported JPEGs for browsing. Use original DICOM files with appropriate software for diagnostic review.
