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



var termkit = require( '..' ) ;
var term = termkit.terminal ;
var TextBuffer = termkit.TextBuffer ;



describe( "TextBuffer" , () => {
	
	it( "TextBuffer should preserve newline" , () => {
		var textBuffer = new TextBuffer() ;
		expect( textBuffer.getText( textBuffer.setText( 'one\ntwo\nthree' ) ) ).to.be( 'one\ntwo\nthree' ) ;
	} ) ;

	it( "wraps a TextBox at whole columns when its width is fractional" , () => {
		var screen = new termkit.ScreenBuffer( { width: 20 , height: 5 } ) ;
		var box = new termkit.TextBox( {
			outputDst: screen , x: 2 , width: 6.6 , height: 3 , wordWrap: true , noDraw: true
		} ) ;
		box.appendContent( 'abcdefgh' , true ) ;
		box.textBuffer.draw() ;
		var rows = screen.dumpChars().split( '\n' ) ;
		expect( rows[ 0 ].trimEnd() ).to.be( '  abcdef' ) ;
		expect( rows[ 1 ].trimEnd() ).to.be( '  gh' ) ;

		box.setSizeAndPosition( { width: 0.5 } ) ;
		expect( box.textBuffer.getLineText( 0 ) ).to.be( 'a' ) ;
		expect( box.textBuffer.getText() ).to.be( 'abcdefgh' ) ;
	} ) ;
} ) ;

