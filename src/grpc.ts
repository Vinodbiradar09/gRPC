// Here we will write the code with strict types 

// ./node_modules/@grpc/proto-loader/build/bin/proto-loader-gen-types.js  --longs=String --enums=String --defaults --oneofs --grpcLib=@grpc/grpc-js --outDir=protogenerated ./src/a.proto 
// the above command is used to generate the strict types here --outDir=protogenerated a name of the folder were we want to generate the strict types and make sure to put this in src folder not means it will give you the error and ./src/a.proto is the file were we defined the proto buffer binary 

import path from "path";
import { fileURLToPath } from "url";
import * as grpc from "@grpc/grpc-js";
import  type { GrpcObject, ServiceClientConstructor } from "@grpc/grpc-js"
import * as protoLoader from "@grpc/proto-loader";
import type { ProtoGrpcType } from "./protogenerated/a.js";
import type { AddressBookServiceHandlers } from "./protogenerated/AddressBookService.js";
import { Status } from "@grpc/grpc-js/build/src/constants.js";

// okay bunch of imports 
// 1. the first four imports are we know 
// 2. ProtoGrpcType from ./protogenerated/a.js now this is a.proto which is converted to the a.ts for the typescript code 
// 3. AddressBookServiceHandlers from "./protogenerated/AddressBookService.js" now this handler includes all the rpc function present in the that service 
// 4. the status for sending the response 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageDefinition = protoLoader.loadSync(path.join(__dirname , "../src/a.proto")); // brings the file 
const personProto = grpc.loadPackageDefinition(packageDefinition) as unknown as ProtoGrpcType; // loads the package and we assert the type of the ProtoGrpcTypes definition of the .proto file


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


const handler : AddressBookServiceHandlers = {
    AddPerson : (call , callback)=>{
        const {name , age} = call.request;
        let person = {
            name,
            age
        }
        PERSONS.push(person);
        callback(null , person)
    },

    GetPersonByName : (call , callback)=>{
        const {name} = call.request;
        const person = PERSONS.find(per => per.name === name);
        if(person){
            callback(null , person)
        } else {
            callback({
                code : Status.NOT_FOUND,
                details : "user not found",
            }, null);
        }
    },

    DeletePersonByName : (call , callback)=>{
        const {name} = call.request;
        const person = PERSONS.find(per => per.name === name);
        if(person){
            callback(null , person);
        } else {
            callback({
                code : Status.NOT_FOUND,
                details : "user not found",
            }, null)
        }
    }
}

const server = new grpc.Server();
server.addService((personProto.AddressBookService).service , handler);
server.bindAsync("0.0.0.0:50051" , grpc.ServerCredentials.createInsecure() , (error , port)=>{
    console.log("gRPC server is running at port 50051");
    server.start();
})