// Manages session cookies, logout and page protection.


//generates a unique session token.
function generateToken(){
    let token = crypto.randomUUID();
    return token;
}

function saveCookie(name, value){
 document.cookie = name + "=" + value + "; path=/";
}
 
function getCookie(name){
    let cookies = document.cookie.split("; ");
     for (let i = 0; i < cookies.length; i++) {
        let parts = cookies[i].split("=");
        if (parts[0] === name) {
            return parts[1];
        }
    }
    return null;
}
// Deletes a cookie by setting its maximum age to zero.
function deleteCookie(name){
    document.cookie = name + "=; max-age=0; path=/";
}

function startSession(userId){
    let token = generateToken();
    saveCookie("token", token);
    saveCookie("userId", userId);
}

function isAuthenticated(){
    let token = getCookie("token");
    let userId = getCookie("userId");
    return token !== null && userId !== null;
}
// Deletes the session cookies and redirects to the login page.
function logout(){
    deleteCookie("token");
    deleteCookie("userId");
    window.location.href = "login.html";
}

function protectPage(){
    if (!isAuthenticated()) {
        window.location.href = "login.html";
    }
}