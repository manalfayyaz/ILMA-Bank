// Saves and retrieves transactions using localStorage.
function getSavedTransactions(accountId){

    let key = "transactions_" + accountId;

    let saved = localStorage.getItem(key);

    if(saved === null){

        return [];

    }

    return JSON.parse(saved);
}


function saveTransaction(accountId, transaction){

    let transactions = getSavedTransactions(accountId);

    transactions.push(transaction);

    let key = "transactions_" + accountId;

    localStorage.setItem(key, JSON.stringify(transactions));
}


function mergeTransactions(data, accountId){

    let saved = getSavedTransactions(accountId);

    for(let i = 0; i < saved.length; i++){

        data.transactions.push(saved[i]);

    }

    return data;
}