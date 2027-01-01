// Displays user information, bank accounts and account balances.

let userId = getCookie("userId");
let totalBalance = 0;

function loadUserProfile(userId){
    let xr = new XMLHttpRequest();
    xr.open("GET", "data/profile_" + userId + ".json", true);
    xr.onreadystatechange = function(){
        if (xr.readyState !== 4){
            return;
        }
        if (xr.status === 200){
            let profile = JSON.parse(xr.responseText);
            displayUserInfo(profile);
            displayAccounts(profile);
        } else {
            console.log("Profile not found");
        }
    };
    xr.send();
}

function displayUserInfo(profile) {
    document.getElementById("welcomeMessage").textContent =
        "Welcome, " + profile.username;
}

function displayAccounts(profile) {
    let accounts = profile.bank_accounts;
    let container = document.getElementById("accounts");
    container.innerHTML = "";
    totalBalance = 0;

    for (let i = 0; i < accounts.length; i++){
        let account = accounts[i];

        let card = document.createElement("div");
        card.className = "account-card";

        card.textContent =
            account.account_type + " - " + account.bank_account_id;

        container.appendChild(card);

        loadBalance(account.bank_account_id, card);

        card.addEventListener("click", function() {
            window.location.href = "account.html?id=" +
                account.bank_account_id;
        });
    }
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

function loadBalance(accountId, card){
    let xr = new XMLHttpRequest();

    xr.open("GET", "data/transactions_" + accountId + ".json", true);

    xr.onload = function(){
        if (xr.status === 200){
            let data = JSON.parse(xr.responseText);

            data = mergeTransactions(data, accountId);

            let balance = calculateBalance(data);

            calculateTotal(balance);

            let amount = document.createElement("span");

            amount.textContent = "$" + balance.toFixed(2);

            card.appendChild(amount);
        }else{
            card.append("Balance unavailable");
        }
    };

    xr.send();
}

function calculateTotal(balance){
    totalBalance += balance;

    document.getElementById("totalBalance").textContent =
        "$" + totalBalance.toFixed(2);
}

if (isAuthenticated()){
    loadUserProfile(userId);
}