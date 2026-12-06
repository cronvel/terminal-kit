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


describe( "Synchronous progress bar item labels" , () => {
	const assert = require( 'assert' ).strict ;
	const progressBar = require( '../lib/progressBar.js' ) ;

	function fixture( items = 3 ) {
		const labels = [] ;
		const noop = () => {} ;
		const terminal = Object.assign( () => {} , {
			width: 80 ,
			saveCursor: noop , restoreCursor: noop , column: noop ,
			blue: noop , cyan: noop , yellow: noop , bold: noop
		} ) ;
		// Keep ordinary refreshes throttled without using real timers.
		const bar = progressBar.call( terminal , {
			syncMode: true , items , minRefreshTime: Infinity ,
			itemStyle: text => labels.push( text.trim() )
		} ) ;
		return { bar , labels } ;
	}

	it( "renders the first active item before the next ordinary refresh" , () => {
		const { bar , labels } = fixture() ;
		bar.startItem( 'first.csv' ) ;
		assert.deepEqual( labels , [ '' , 'first.csv' ] ) ;
	} ) ;

	it( "clears the last active item even when there is more work" , () => {
		const { bar , labels } = fixture() ;
		bar.startItem( 'first.csv' ) ;
		bar.itemDone( 'first.csv' ) ;
		assert.deepEqual( labels , [ '' , 'first.csv' , '' ] ) ;
	} ) ;

	it( "keeps ordinary updates throttled even while an item is active" , () => {
		const { bar , labels } = fixture() ;
		bar.startItem( 'first.csv' ) ;
		const before = labels.length ;
		bar.update( { progress: 0.25 } ) ;
		bar.startItem( 'second.csv' ) ;
		assert.equal( labels.length , before ) ;
	} ) ;

	it( "still renders completion immediately" , () => {
		const { bar , labels } = fixture( 1 ) ;
		bar.startItem( 'first.csv' ) ;
		const before = labels.length ;
		bar.itemDone( 'first.csv' ) ;
		assert.equal( labels.length , before + 1 ) ;
		assert.equal( labels[ labels.length - 1 ] , '' ) ;
	} ) ;
} ) ;
