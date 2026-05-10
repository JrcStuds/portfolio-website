const config = {
    "name": "Wonder Woman by George Perez Vol. 3",
    "default_name": "Wonder Woman",
    "page_count": 22,
    "intro": 4,
    "issues": [
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        35
    ]
};


const issueList = document.getElementById("issue-list");
const inputs = {
    "fileInput": document.getElementById("upload"),
    "nameInput": document.getElementById("name"),
    "defaultNameInput": document.getElementById("default-name"),
    "defaultPagecountInput": document.getElementById("default-pagecount"),
    "introPagesInput": document.getElementById("intro-pages")
};


async function processTrade() {
    // check for null values on inputs
    if (inputs.fileInput.files.length === 0) return alert("Select a file/s first");
    if (inputs.nameInput.value === "") return alert("Input the name of the trade");
    if (inputs.defaultNameInput.value === "") return alert("Input the default name of the issues");
    if (inputs.defaultPagecountInput.value === "") return alert("Input the default pagecount");
    if (inputs.introPagesInput.value == "") return alert("Input the number of intro pages")

    // create zip object with images from all trade files
    const images = new JSZip();
    for (let i = 0; i < inputs.fileInput.files.length; i++) {
        const contents = await images.loadAsync(inputs.fileInput.files[i]);
    };
    const imageKeys = Object.keys(images.files) // create a list of keys of all images
    
    // create a new output zip object
    const output = new JSZip();
    // loop through the issues in config.issues
    let i = inputs.introPagesInput.value;
    for (let j = 0; j < issueList.children.length; j++) {
        if (i >= imageKeys.length) break;
        
        // create new zip file for the issue
        const issue = new JSZip();
        const issueInputs = {
            "name": issueList.children[j].children[0].value,
            "pagecount": issueList.children[j].children[1].value,
            "bufferPage": issueList.children[j].children[2].value
        };
        if (Number.isInteger(issueInputs.name)) {
            issueInputs.name = inputs.defaultNameInput.value + " #" + issueInputs.name;
        };
        if (issueInputs.pagecount === "") {
            issueInputs.pagecount = inputs.defaultPagecountInput.value
        }
        if (issueInputs.checked) {
            issueInputs.pagecount++
        }

        // copy in cover image
        const imageKey = imageKeys[i];
        const imageData = await images.file(imageKey).async("uint8array");
        issue.file(imageKey, imageData);
        i++;
        
        // loop through page count and copy in images
        for (let pageCount = issueInputs.pagecount; pageCount > 0; pageCount--) {
            if (i >= imageKeys.length) break;

            const imageKey = imageKeys[i];
            const imageData = await images.file(imageKey).async("uint8array");
            const imageFile = issue.file(imageKey, imageData);
            i++;

            issue.file(imageKey).async("blob").then(blob => {
                const img = new Image();
                img.src = URL.createObjectURL(blob);
                img.onload = function() {
                    pageCount -= Math.floor(img.naturalWidth / img.naturalHeight);
                    URL.revokeObjectURL(img.src);
                };
            });
        };

        // turn the issue into a cbz and add it to output
        const issueData = await issue.generateAsync({type:"uint8array"});
        const issueName = issueInputs.name + ".cbz"
        output.file(issueName, issueData)
    };

    // create zip file from output 
    const newZipBlob = await output.generateAsync({type:"blob"});

    // create and use link to download output zip
    const link = document.createElement('a');
    link.href = URL.createObjectURL(newZipBlob);
    link.download = document.getElementById("name").value + ".zip";
    link.click();

    // remove the newly created link
    URL.revokeObjectURL(link.href);
}


function addIssue() {
    const newIssue = document.createElement('div');
    newIssue.className = "issue-row";
    newIssue.innerHTML = `
        <input type="text" placeholder="Name">
        <input type="number" placeholder=${inputs.defaultPagecountInput.value ? inputs.defaultPagecountInput.value : "Number"}>
        <input type="checkbox">
    `;
    issueList.appendChild(newIssue);
}


function removeIssue() {
    const issues = issueList.children;
    if (issues.length > 1) {
        issueList.removeChild(issues[issues.length - 1]);
    }
}


function pagecountChange(value) {
    for (const row of issueList.children) {
        row.children[1].placeholder = value
    }
}