/*
	Terminal Kit

	Copyright (c) 2009 - 2022 Cédric Ronvel

	The MIT License (MIT)

	Permission is hereby granted, free of charge, to any person obtaining a copy
	of this software and associated documentation files (the "Software"), to deal
	in the Software without restriction, including without limitation the rights
	to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
	copies of the Software, and to permit persons to whom the Software is
	furnished to do so, subject to the following conditions:

	The above copyright notice and this permission notice shall be included in all
	copies or substantial portions of the Software.

	THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
	IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
	FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
	AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
	LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
	OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
	SOFTWARE.
*/

"use strict" ;



var termkit = require( '../lib/termkit.js' ) ;
var term = termkit.terminal ;



describe( "Find" , () => {
	it( "how to test a terminal lib with Tea-Time..." ) ;
} ) ;



describe( "String width" , () => {

	it( ".markupWidth()" , () => {
		expect( termkit.markupWidth( '^CBook^Ymark^Rs' ) ).to.be( 9 ) ;
	} ) ;
	
	it( ".truncateString()" , () => {
		expect( termkit.truncateString( '$za' , 2 ) ).to.be( '$z' ) ;
		expect( termkit.truncateString( '$za' , 3 ) ).to.be( '$za' ) ;
		expect( termkit.truncateString( '$za' , 4 ) ).to.be( '$za' ) ;
		expect( termkit.truncateString( 'aé＠à' , 2 ) ).to.be( 'aé' ) ;
		expect( termkit.truncateString( 'aé＠à' , 3 ) ).to.be( 'aé' ) ;
		expect( termkit.truncateString( 'aé＠à' , 4 ) ).to.be( 'aé＠' ) ;
		expect( termkit.truncateString( 'aé＠à' , 5 ) ).to.be( 'aé＠à' ) ;
		expect( termkit.truncateString( 'aé＠à' , 6 ) ).to.be( 'aé＠à' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 2 ) ).to.be( 'aé' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 3 ) ).to.be( 'aé' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 4 ) ).to.be( 'aé汉' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 5 ) ).to.be( 'aé汉' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 6 ) ).to.be( 'aé汉字' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 7 ) ).to.be( 'aé汉字à' ) ;
		expect( termkit.truncateString( 'aé汉字à' , 8 ) ).to.be( 'aé汉字à' ) ;
		
		expect( termkit.truncateString( 'aé汉\x1b[1m\x1b[1m字à' , 3 ) ).to.be( 'aé' ) ;
		expect( termkit.truncateString( 'aé汉\x1b[1m\x1b[1m字à' , 4 ) ).to.be( 'aé汉' ) ;
		expect( termkit.truncateString( 'aé汉\x1b[1m\x1b[1m字à' , 5 ) ).to.be( 'aé汉\x1b[1m\x1b[1m' ) ;
		expect( termkit.truncateString( 'aé汉\x1b[1m\x1b[1m字à' , 6 ) ).to.be( 'aé汉\x1b[1m\x1b[1m字' ) ;
	} ) ;
} ) ;



describe( "Misc" , () => {
	it( "Auto-instance" , () => {
		expect( term ).to.be.an( termkit.Terminal ) ;
	} ) ;
} ) ;




describe( "Terminal cleanup listeners" , () => {
	const assert = require( 'assert' ).strict ;
	const { execFileSync } = require( 'child_process' ) ;
	const modulePath = require.resolve( '../lib/termkit.js' ) ;

	function runIsolated( body ) {
		const program = [
			'const assert = require("assert").strict' ,
			'const { PassThrough } = require("stream")' ,
			'const termkit = require(' + JSON.stringify( modulePath ) + ')' ,
			'const run = ' + body ,
			'run().catch(error => { console.error(error); process.exitCode = 1; })'
		].join( ';' ) ;
		assert.doesNotThrow( () => execFileSync( process.execPath , [ '-e' , program ] , { stdio: 'pipe' } ) ) ;
	}

	it( "releases only its own process lifecycle and SIGWINCH listeners" , () => {
		runIsolated( async () => {
			const events = [ 'exit' , 'asyncExit' , 'beforeExit' , 'SIGWINCH' ] ;
			const listeners = () => events.map( name => process.listeners( name ) ) ;
			const original = listeners() ;
			const create = () => termkit.createTerminal( {
				stdin: new PassThrough() , stdout: new PassThrough() , stderr: new PassThrough() ,
				preferProcessSigwinch: true , isTTY: false
			} ) ;
			const first = create() ;
			const afterFirst = listeners() ;
			const second = create() ;
			await second.asyncCleanup() ;
			assert.deepEqual( listeners() , afterFirst ) ;
			await first.asyncCleanup() ;
			await first.asyncCleanup() ;
			assert.deepEqual( listeners() , original ) ;
		} ) ;
	} ) ;

	it( "signals completion when asyncExit initiates cleanup" , () => {
		runIsolated( async () => {
			const before = process.listeners( 'asyncExit' ) ;
			const term = termkit.createTerminal( {
				stdin: new PassThrough() , stdout: new PassThrough() , stderr: new PassThrough() ,
				isTTY: false
			} ) ;
			const callback = process.listeners( 'asyncExit' ).find( listener => ! before.includes( listener ) ) ;
			assert.ok( callback ) ;
			await new Promise( resolve => callback( 0 , 100 , resolve ) ) ;
			assert.equal( term.shutdown , true ) ;
			assert.deepEqual( process.listeners( 'asyncExit' ) , before ) ;
		} ) ;
	} ) ;

	it( "removes its resize callback from an output stream without removing other callbacks" , () => {
		runIsolated( async () => {
			const stdout = new PassThrough() ;
			stdout.isTTY = true ;
			stdout.columns = 80 ;
			stdout.rows = 24 ;
			const other = () => {} ;
			stdout.on( 'resize' , other ) ;
			const term = termkit.createTerminal( { stdin: new PassThrough() , stdout , stderr: stdout } ) ;
			assert.equal( stdout.listenerCount( 'resize' ) , 2 ) ;
			await term.asyncCleanup() ;
			assert.deepEqual( stdout.listeners( 'resize' ) , [ other ] ) ;
		} ) ;
	} ) ;
} ) ;
