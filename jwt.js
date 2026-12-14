import jwt from 'jsonwebtoken';

export function signToken(payload, secret){
    return jwt.sign(payload, secret);
}

export function verifyToken(token, secret, nowInSeconds){
    if(typeof token != 'string' || !token){
        return null;
    }

    try{
        return jwt.verify(token, secret, {clockTimestamp: nowInSeconds});
    } 
    catch{
        return null;
    }

}