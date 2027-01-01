// Handles validation and money transfers between accounts.

let userId = getCookie("userId");

let accounts = [];
let balances = {};

const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
const fromId = urlParams.get("from");

function loadUserProfile(userId){

    let xr = new XMLHttpRequest();

    xr.open("GET", "data/profile_" + userId + ".json", true);

    xr.onreadystatechange = function(){

        if(xr.readyState !== 4){
            return;
        }

        if(xr.status === 200){

            let profile = JSON.parse(xr.responseText);

            accounts = profile.bank_accounts;

            displayAccounts();

        }else{

            showError("Profile not found");

        }
    };

    xr.send();
}


function displayAccounts(){

    let fromAccount = document.getElementById("fromAccount");

    let toAccount = document.getElementById("toAccount");

    for(let i = 0; i < accounts.length; i++){

        let account = accounts[i];

        let accountType =
            account.account_type.charAt(0).toUpperCase() +
            account.account_type.slice(1);

        let accountText =
            accountType + " - " + account.bank_account_id;

        let fromOption = document.createElement("option");

        fromOption.value = account.bank_account_id;

        fromOption.textContent = accountText;

        fromAccount.appendChild(fromOption);


        let toOption = document.createElement("option");

        toOption.value = account.bank_account_id;

        toOption.textContent = accountText;

        toAccount.appendChild(toOption);


        loadBalance(account.bank_account_id);
    }

    if(fromId !== null){

        fromAccount.value = fromId;

    }

    updateBalances();
}


function loadBalance(accountId){

    let xr = new XMLHttpRequest();

    xr.open("GET", "data/transactions_" + accountId + ".json", true);

    xr.onload = function(){

        if(xr.status === 200){

            let data = JSON.parse(xr.responseText);
            data = mergeTransactions(data, accountId);
            balances[accountId] = calculateBalance(data);

            updateBalances();

        }else{

            showError("Balance unavailable");

        }
    };

    xr.send();
}


function calculateBalance(data){

    let balance = data.opening_balance;

    for(let i = 0; i < data.transactions.length; i++){

        let transaction = data.transactions[i];

        if(transaction.transaction_type === "deposit"){

            balance += transaction.amount;

        }else if(transaction.transaction_type === "withdrawal"){

            balance -= transaction.amount;

        }
    }

    return balance;
}


function updateBalances(){

    let fromAccount = document.getElementById("fromAccount").value;

    let toAccount = document.getElementById("toAccount").value;

    document.getElementById("fromBalance").textContent = "";

    document.getElementById("toBalance").textContent = "";

    if(balances[fromAccount] !== undefined){

        document.getElementById("fromBalance").textContent =
            "Available Balance: $" +
            balances[fromAccount].toFixed(2);

    }

    if(balances[toAccount] !== undefined){

        document.getElementById("toBalance").textContent =
            "Current Balance: $" +
            balances[toAccount].toFixed(2);

    }
}


function showError(message){

    document.getElementById("transferError").textContent =
        message;
}


document.getElementById("fromAccount").addEventListener("change", function(){

    updateBalances();

    showError("");

});


document.getElementById("toAccount").addEventListener("change", function(){

    updateBalances();

    showError("");

});


document.getElementById("transferForm").addEventListener("submit", function(event){

    event.preventDefault();

    showError("");

    let fromAccount = document.getElementById("fromAccount").value;

    let toAccount = document.getElementById("toAccount").value;

    let amount = Number(document.getElementById("amount").value);


    if(fromAccount === "" || toAccount === ""){

        showError("Please select both accounts");

        return;
    }


    if(fromAccount === toAccount){

        showError("Please select two different accounts");

        return;
    }


    if(!Number.isFinite(amount) || amount <= 0){

        showError("Please enter a valid amount");

        return;
    }


    if(balances[fromAccount] === undefined ||
       balances[toAccount] === undefined){

        showError("Account balance unavailable");

        return;
    }


    if(amount > balances[fromAccount]){

        showError("Insufficient funds");

        return;
    }


    let newFromBalance = balances[fromAccount] - amount;

    let newToBalance = balances[toAccount] + amount;


    let confirmationCode =
        Math.floor(1000 + Math.random() * 9000);

    let date = new Date();

let transactionDate =
    date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");


let withdrawal = {

    transaction_id: "TXN" + Date.now() + "W",

    transaction_date: transactionDate,

    transaction_type: "withdrawal",

    description: "Transfer to account " + toAccount,

    amount: amount,

    currency: "CAD"

};


let deposit = {

    transaction_id: "TXN" + Date.now() + "D",

    transaction_date: transactionDate,

    transaction_type: "deposit",

    description: "Transfer from account " + fromAccount,

    amount: amount,

    currency: "CAD"

};


saveTransaction(fromAccount, withdrawal);

saveTransaction(toAccount, deposit);    

    let transfer = {

        userId: userId,

        fromAccount: fromAccount,

        toAccount: toAccount,

        amount: amount.toFixed(2),

        newFromBalance: newFromBalance.toFixed(2),

        newToBalance: newToBalance.toFixed(2),

        confirmationCode: confirmationCode

    };


    sessionStorage.setItem("transfer", JSON.stringify(transfer));

    window.location.href = "confirmation.html";

});


if(isAuthenticated()){

    loadUserProfile(userId);

}