// Handles login validation, profile loading and Remember Me.

// Retrieve the userlogin credentials
function login(event){
    //Refresh without load
    event.preventDefault();
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    //Seprate user ID from username 
    let userId = username.replace("user", "");
    loadProfile(userId, username, password);
}

document.getElementById("loginForm").addEventListener("submit", login);

function loadProfile(userId, username, password){
    let xr = new XMLHttpRequest();
    xr.open("GET", "data/profile_" + userId + ".json", true);
    xr.onreadystatechange = function(){
    if(xr.readyState !== 4){
        return;
    }
    if (xr.status === 200){
        let profile = JSON.parse(xr.responseText);
        if (Number(userId) === profile.user_id && username === profile.username && password === profile.password){
    rememberUsername(username);
    startSession(userId);
    window.location.href = "profile.html";
    //JSON file exist credentials are incorrect
    }else{
    showError("Invalid username or password");
    }
    //AJAX request was unsuccessful
    }else{
      showError("Invalid username or password");
        }
    };
    xr.send();
}

function showError(message){
    document.getElementById("errorMessage").textContent = message;
}

function rememberUsername(username){
    let remember = document.getElementById("remember").checked;
    if (remember){
        localStorage.setItem("rememberedUsername", username);
    }else{
        localStorage.removeItem("rememberedUsername");
    }
}

function loadRememberedUsername(){
    let username = localStorage.getItem("rememberedUsername");
    if (username !== null){
        document.getElementById("username").value = username;
        document.getElementById("remember").checked = true;
    }
}

loadRememberedUsername();
