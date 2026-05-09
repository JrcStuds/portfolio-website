async function processZip() {
    const fileInput = document.getElementById("upload");
    if (fileInput.files.length === 0) return alert("Select a file first");

    const file = fileInput.files[0];
    const zip = new JSZip();

    const contents = await zip.loadAsync(file);
    const newZipBlob = await zip.generateAsync({type:"blob"});

    const link = document.createElement('a');
    link.href = URL.createObjectURL(newZipBlob);
    link.download = "newname.zip";
    link.click()

    URL.revokeObjectURL(link.href)
}