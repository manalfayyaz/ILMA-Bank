// Displays transfer confirmation and updated account balances.

let userId = getCookie("userId");

let transfer = JSON.parse(sessionStorage.getItem("transfer"));


function loadUserProfile(userId){

    let xr = new XMLHttpRequest();

    xr.open("GET", "data/profile_" + userId + ".json", true);

    xr.onreadystatechange = function(){

        if(xr.readyState !== 4){
            return;
        }

        if(xr.status === 200){

            let profile = JSON.parse(xr.responseText);

            displayConfirmation(profile);

        }else{

            alert("Profile not found");

            window.location.href = "profile.html";

        }
    };

    xr.send();
}


function displayConfirmation(profile){

    let accounts = profile.bank_accounts;

    let fromType = "";
    let toType = "";

    for(let i = 0; i < accounts.length; i++){

        let account = accounts[i];

        if(account.bank_account_id == transfer.fromAccount){

            fromType = account.account_type;

        }

        if(account.bank_account_id == transfer.toAccount){

            toType = account.account_type;

        }
    }


    if(fromType === "" || toType === ""){

        alert("Invalid transfer");

        window.location.href = "profile.html";

        return;
    }


    document.getElementById("confirmationCode").textContent =
        transfer.confirmationCode;

    document.getElementById("transferAmount").textContent =
        "$" + transfer.amount;


    document.getElementById("fromType").textContent =
        fromType;

    document.getElementById("fromNumber").textContent =
        transfer.fromAccount;

    document.getElementById("newFromBalance").textContent =
        "$" + transfer.newFromBalance;


    document.getElementById("toType").textContent =
        toType;

    document.getElementById("toNumber").textContent =
        transfer.toAccount;

    document.getElementById("newToBalance").textContent =
        "$" + transfer.newToBalance;

}


if(isAuthenticated()){

    if(transfer === null || transfer.userId !== userId){

        window.location.href = "transfer.html";

    }else{

        loadUserProfile(userId);

    }
}