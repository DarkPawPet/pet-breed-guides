const {convert,build}=require('./fit.js'),assert=require('node:assert/strict');
assert.equal(convert(13.4,'in'),34.036);assert.equal(convert(34.036,'cm'),13.4);
assert.equal(build('Dog','in','13.4','32'),'https://tools.darkpawpet.com/?unit=in&measure=13.4');
assert.equal(build('Cat','cm','24','32'),'https://tools.darkpawpet.com/cat-collar-harness-size-calculator.html?unit=cm&neck=24&chest=32');
assert(build('Cat','cm','','32').endsWith('unit=cm&chest=32'));
for(const n of ['','0','-2','abc','301'])assert.throws(()=>build('Dog','cm',n,''));
console.log('Conversion, invalid inputs and three chart handoffs passed.');
