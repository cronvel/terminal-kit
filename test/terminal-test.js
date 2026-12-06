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


describe( "Child focus navigation" , () => {
	const assert = require( 'node:assert/strict' ) ;
	const Element = require( '../lib/document/Element.js' ) ;
	const Document = require( '../lib/document/Document.js' ) ;

	function fixture( hidden , initialIndex ) {
		var calls = [] , parent = Object.create( Element.prototype ) ;
		parent.children = hidden.map( ( isHidden , index ) => ( {
			hidden: isHidden ,
			parent ,
			listenerCount: event => event === 'focus' ? 1 : 0 ,
			emit: ( event , focused , type ) => {
				if ( event === 'focus' && focused ) { calls.push( [ index , type ] ) ; }
			}
		} ) ) ;
		parent.document = {
			focusElement: initialIndex === null ? null : parent.children[ initialIndex ] ,
			clickOutCandidates: new Set() ,
			giveFocusTo_: Document.prototype.giveFocusTo_
		} ;
		parent.listenerCount = () => 0 ;
		return { parent , calls } ;
	}

	it( "skips hidden children when moving forward or backward" , () => {
		var { parent , calls } = fixture( [ false , true , false ] , 0 ) ;
		assert.equal( parent.focusNextChild() , parent.children[ 2 ] ) ;
		assert.equal( parent.focusPreviousChild() , parent.children[ 0 ] ) ;
		assert.deepEqual( calls , [ [ 2 , 'cycle' ] , [ 0 , 'backCycle' ] ] ) ;
	} ) ;

	it( "does not focus a hidden child when the list only has hidden children" , () => {
		var { parent , calls } = fixture( [ true , true ] , null ) ;
		parent.focusNextChild() ;
		parent.focusPreviousChild() ;
		assert.equal( parent.document.focusElement , null ) ;
		assert.deepEqual( calls , [] ) ;
	} ) ;

	it( "keeps current focus when moving without wrap toward a hidden endpoint" , () => {
		var { parent , calls } = fixture( [ true , false , true ] , 1 ) ;
		parent.focusNextChild( false ) ;
		parent.focusPreviousChild( false ) ;
		assert.equal( parent.document.focusElement , parent.children[ 1 ] ) ;
		assert.deepEqual( calls , [] ) ;
	} ) ;
} ) ;
