const { Firestore } = require('@google-cloud/firestore');
const { PubSub } = require('@google-cloud/pubsub');

let firestore;
let pubsub;
function db() { if (!firestore) firestore = new Firestore(); return firestore; }
function bus() { if (!pubsub) pubsub = new PubSub(); return pubsub; }
module.exports = { db, bus };
