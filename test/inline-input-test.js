"use strict" ;

const EventEmitter = require( 'events' ) ;
const termkit = require( '..' ) ;

function createInput( widthOptions ) {
	const screen = new termkit.ScreenBuffer( { width: 80 , height: 25 } ) ;
	const document = new termkit.Document( {
		outputDst: screen ,
		eventSource: new EventEmitter() ,
		noInput: true
	} ) ;
	return new termkit.InlineInput( {
		... widthOptions ,
		parent: document ,
		y: 1 ,
		content: 'answer' ,
		prompt: { content: 'Prompt text: ' } ,
		noDraw: true
	} ) ;
}

describe( "InlineInput" , () => {
	it( "uses the percentage width for the prompt without an absolute width" , () => {
		const input = createInput( { autoWidth: 0.5 } ) ;
		expect( input.outputWidth ).to.be( 40 ) ;
		expect( input.promptTextBox.outputWidth ).to.be( 13 ) ;
		expect( input.promptTextBox.outputHeight ).to.be( 1 ) ;
		expect( input.outputY ).to.be( 1 ) ;
		expect( input.getValue() ).to.be( 'answer' ) ;
	} ) ;

	it( "keeps an absolute width when no percentage is specified" , () => {
		const input = createInput( { width: 40 } ) ;
		expect( input.outputWidth ).to.be( 40 ) ;
		expect( input.promptTextBox.outputWidth ).to.be( 13 ) ;
		expect( input.promptTextBox.outputHeight ).to.be( 1 ) ;
		expect( input.outputY ).to.be( 1 ) ;
		expect( input.getValue() ).to.be( 'answer' ) ;
	} ) ;
} ) ;
