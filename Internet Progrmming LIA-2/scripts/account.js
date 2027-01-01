// Displays account details and filters transaction history.

let transactionData;

const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
const id = urlParams.get("id");

console.log(id);

document.getElementById("accountId").textContent = id;

document.getElementById("transferLink").href =
    "transfer.html?from=" + id;

let userId = getCookie("userId");


function loadUserProfile(userId){

    let xr = new XMLHttpRequest();

    xr.open("GET", "data/profile_" + userId + ".json", true);

    xr.onreadystatechange = function(){

        if(xr.readyState !== 4){
            return;
        }

        if(xr.status === 200){

            let profile = JSON.parse(xr.responseText);

            displayAccountInfo(profile);

        }else{

            console.log("Profile not found");

        }
    };

    xr.send();
}


function displayAccountInfo(profile){

    let accounts = profile.bank_accounts;

    for(let i = 0; i < accounts.length; i++){

        let account = accounts[i];

        if(account.bank_account_id == id){

            document.getElementById("accountType").textContent =
                account.account_type;

            loadTransactions(id);

            return;
        }
    }

    alert("Account not found");

    window.location.href = "profile.html";
}


function loadTransactions(id){

    let xr = new XMLHttpRequest();

    xr.open("GET", "data/transactions_" + id + ".json", true);

    xr.onload = function(){

        if(xr.status === 200){

            let data = JSON.parse(xr.responseText);

            data = mergeTransactions(data, id);

            transactionData = data;

            let balance = calculateBalance(data);

            document.getElementById("accountBalance").textContent =
                "$" + balance.toFixed(2);

            displayTransactions(data);

        }else{

            console.log("Transactions not found");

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


function displayTransactions(data, startDate = "", endDate = ""){

    let tableBody = document.getElementById("transactionBody");

    tableBody.innerHTML = "";

    let balance = data.opening_balance;

    let rows = [];

    data.transactions.sort(function(a, b){

        return new Date(a.transaction_date) -
               new Date(b.transaction_date);

    });

    for(let i = 0; i < data.transactions.length; i++){

        let transaction = data.transactions[i];

        if(transaction.transaction_type === "deposit"){

            balance += transaction.amount;

        }else if(transaction.transaction_type === "withdrawal"){

            balance -= transaction.amount;

        }

        if(startDate !== "" &&
           transaction.transaction_date < startDate){

            continue;

        }

        if(endDate !== "" &&
           transaction.transaction_date > endDate){

            continue;

        }

        let row = document.createElement("tr");

        row.innerHTML =
            "<td>" + transaction.transaction_date + "</td>" +
            "<td>" + transaction.description + "</td>" +
            "<td>" + transaction.transaction_type + "</td>" +
            "<td>$" + transaction.amount.toFixed(2) + "</td>" +
            "<td>$" + balance.toFixed(2) + "</td>";

        rows.push(row);
    }

    rows.reverse();

    let limit = rows.length;

    if(startDate === "" && endDate === ""){

        limit = Math.min(rows.length, 20);

    }

    for(let i = 0; i < limit; i++){

        tableBody.appendChild(rows[i]);

    }

    if(rows.length === 0){

        tableBody.innerHTML =
            "<tr><td colspan='5'>No transactions found</td></tr>";

    }
}


document.getElementById("filterBtn").addEventListener("click", function(){

    let startDate = document.getElementById("startDate").value;

    let endDate = document.getElementById("endDate").value;

    if(startDate !== "" && endDate !== "" && startDate > endDate){

        alert("Start date cannot be after end date");

        return;
    }

    if(transactionData){

        displayTransactions(transactionData, startDate, endDate);

    }

});


if(isAuthenticated()){

    loadUserProfile(userId);

}