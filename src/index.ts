import path from 'path';
import { fileURLToPath } from "url";
import * as grpc from "@grpc/grpc-js" // to use the server in the node.js we import the http or https and to use the express server we import the express module were all the servers are written so now we are importing the grpc-js for the HTTP/2 connections , See the gRPC is a remote procedure call to start a server how we require the express like that to start the gRPC HTTP/2 we require the gRPC libs 
import  type { ServiceClientConstructor } from "@grpc/grpc-js"
import * as protoLoader from "@grpc/proto-loader" // this is to load the proto file 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageDefinition = protoLoader.loadSync(path.join(__dirname , "../src/a.proto")); // brings the file 
const personProto = grpc.loadPackageDefinition(packageDefinition); // loads the package definition of the .proto file

const PERSONS = [
    {
        name: "vinod",
        age: 450
    },
    {
      name: "shambavi",
      age: 450
    },
    {
      name: "piyush",
      age: 450
    },
    {
      name: "rihana",
      age: 450
    },
];

// right now we are not maintaining the types so either use any or ts ignore
//@ts-ignore 
// here the call is like simple req and callback is like res 
// the call is used to get the data and callback is used to send the data 
function addPerson(call , callback){
    console.log("call" , call);
    let person = {
        name : call.request.name, // getting the name as req.body.name 
        age : call.request.age,   // getting the name as req.body.age
    }
    PERSONS.push(person);
    callback(null , person);      // it is a callback (null is for no errors) and sending the person to other side same res.json({person});
}

//@ts-ignore
function getPersonByName (call , callback){
    const {name} = call.request;
    const person = PERSONS.find(per => per.name === name);
    // const includesPerson = PERSONS.includes(name);
    callback(null , person) // send back the response 
    // Notice we don't need to write any logic for the compressing the data to binary proto buff's the gRPC handles it automatically under the hood it automatically reaches the proto buff's other side 
}


const server = new grpc.Server(); // creating the server for gRPC similar to the const app = express();

server.addService((personProto.AddressBookService as ServiceClientConstructor).service , {addPerson : addPerson , getPersonByName : getPersonByName});
// app.get("/person" , addPerson) in Rest we do this right if any request came to the /person similarly in our .proto file there can be multiple service so we are fetching the personProto.AddressBookService and this service can have multiple rpc calls
// in future if we have another service thne it would be like this 
// server.addService((personProto.EmailService as ServiceClientConstructor).service , {resendEmail : resendEmail});
// see the personProto has a all the service and messages in it 

// now we are listening to server of the gRPC how we do in express app.listen(3000) similarly we are doing this in 50051 port and giving the ServerCredentials in prod we don't give the createInsecure  and a callback which error as parameter
server.bindAsync("0.0.0.0:50051" , grpc.ServerCredentials.createInsecure() , ( error , port)=>{
    console.log("gRPC server running at http://127.0.0.1:50051");
    server.start(); // and starting the server
});

// Just like Http gRPC is also a popular protocol


// console.log the call and check what it has you can see we have a request key and value of it object of name and age 
// ServerWritableStreamImpl {
//   _events: {
//     close: undefined,
//     error: [Function (anonymous)],
//     prefinish: undefined,
//     finish: undefined,
//     drain: undefined
//   },
//   _writableState: WritableState {
//     highWaterMark: 16,
//     length: 0,
//     corked: 0,
//     onwrite: [Function: bound onwrite],
//     writelen: 0,
//     bufferedIndex: 0,
//     pendingcb: 0,
//     [Symbol(kState)]: 17580813,
//     [Symbol(kBufferedValue)]: null
//   },
//   _maxListeners: undefined,
//   path: '/AddressBookService/AddPerson',
//   call: BaseServerInterceptingCall {
//     stream: Http2Stream {
//       id: 1,
//       closed: false,
//       destroyed: false,
//       state: {
//         state: 2,
//         weight: 16,
//         sumDependencyWeight: 0,
//         localClose: 0,
//         remoteClose: 0,
//         localWindowSize: 65519
//       },
//       readableState: ReadableState {
//         highWaterMark: 65536,
//         buffer: [],
//         bufferIndex: 0,
//         length: 0,
//         pipes: [],
//         awaitDrainWriters: null,
//         [Symbol(kState)]: 194512648
//       },
//       writableState: WritableState {
//         highWaterMark: 65536,
//         length: 0,
//         corked: 0,
//         onwrite: [Function: bound onwrite],
//         writelen: 0,
//         bufferedIndex: 0,
//         pendingcb: 0,
//         [Symbol(kState)]: 17564424,
//         [Symbol(kBufferedValue)]: null
//       }
//     },
//     callEventTracker: {
//       addMessageSent: [Function: addMessageSent],
//       addMessageReceived: [Function: addMessageReceived],
//       onCallEnd: [Function: onCallEnd],
//       onStreamEnd: [Function: onStreamEnd]
//     },
//     handler: {
//       func: [Function: bound addPerson],
//       serialize: [Function: serialize],
//       deserialize: [Function: deserialize],
//       type: 'unary',
//       path: '/AddressBookService/AddPerson'
//     },
//     listener: {
//       onReceiveMetadata: [Function: onReceiveMetadata],
//       onReceiveMessage: [Function: onReceiveMessage],
//       onReceiveHalfClose: [Function: onReceiveHalfClose],
//       onCancel: [Function: onCancel]
//     },
//     deadlineTimer: null,
//     deadline: Infinity,
//     maxSendMessageSize: -1,
//     maxReceiveMessageSize: 4194304,
//     cancelled: false,
//     metadataSent: false,
//     wantTrailers: false,
//     cancelNotified: false,
//     incomingEncoding: 'identity',
//     readQueue: [],
//     isReadPending: false,
//     receivedHalfClose: true,
//     streamEnded: false,
//     metricsRecorder: PerRequestMetricRecorder { message: {} },
//     host: 'localhost:50051',
//     decoder: StreamDecoder {
//       maxReadMessageLength: 4194304,
//       readState: 0,
//       readCompressFlag: <Buffer 00>,
//       readPartialSize: <Buffer 00 00 00 0b>,
//       readSizeRemaining: 0,
//       readMessageSize: 11,
//       readPartialMessage: [Array],
//       readMessageRemaining: 0
//     },
//     metadata: Metadata {
//       internalRepr: [Map],
//       opaqueData: Map(0) {},
//       options: {}
//     },
//     connectionInfo: {
//       localAddress: '127.0.0.1',
//       localPort: 50051,
//       remoteAddress: '127.0.0.1',
//       remotePort: 62639
//     },
//     shouldSendMetrics: false
//   },
//   metadata: Metadata {
//     internalRepr: Map(1) { 'user-agent' => [Array] },
//     opaqueData: Map(0) {},
//     options: {}
//   },
//   request: { name: 'hkirat', age: 400 },
//   pendingStatus: { code: 0, details: 'OK' },
//   cancelled: false,
//   trailingMetadata: Metadata {
//     internalRepr: Map(0) {},
//     opaqueData: Map(0) {},
//     options: {}
//   },
//   _eventsCount: 1,
//   [Symbol(shapeMode)]: true,
//   [Symbol(kCapture)]: false
// }
