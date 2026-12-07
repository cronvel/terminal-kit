"use strict" ;

const assert = require( 'assert' ) ;
const EventEmitter = require( 'events' ) ;
const singleLineMenu = require( '../lib/singleLineMenu.js' ) ;

function startMenu( align ) {
	const row = 3 , events = new EventEmitter() ;
	const term = () => {} ;
	let pos = 1 , previousHintX ;
	const style = {
		noFormat: text => {
			if ( text === '<' ) { previousHintX = pos ; }
			pos += text.length ;
		}
	} ;
	style.forceStyleOnReset = style ;

	term.width = 20 ;
	term.grabbing = term.mouseGrabbing = true ;
	term.getCursorLocation = callback => callback( undefined , 1 , row ) ;
	term.column = x => { pos = x ; } ;
	term.moveTo = () => {} ;
	term.moveTo.eraseLineAfter = x => { pos = x ; } ;
	term.on = events.on.bind( events ) ;
	term.removeListener = events.removeListener.bind( events ) ;

	let selected ;
	singleLineMenu.call( term , [ 'first' , 'other' , 'third' ] , {
		align , y: row , selectedIndex: 2 ,
		previousPageHint: '<' , nextPageHint: '>' , style , selectedStyle: style
	} , ( error , result ) => {
		assert.ifError( error ) ;
		selected = result.selectedIndex ;
	} ) ;

	return {
		previousHintX ,
		click: x => events.emit( 'mouse' , 'MOUSE_LEFT_BUTTON_PRESSED' , { x , y: row } ) ,
		submit: () => {
			events.emit( 'key' , 'ENTER' ) ;
			return selected ;
		}
	} ;
}

describe( "singleLineMenu previous-page mouse hint" , () => {
	for ( const align of [ 'center' , 'right' ] ) {
		it( "navigates when clicking the visible hint for " + align + " alignment" , () => {
			const menu = startMenu( align ) ;
			assert( menu.previousHintX > 1 ) ;
			menu.click( menu.previousHintX ) ;
			assert.strictEqual( menu.submit() , 0 ) ;
		} ) ;

		it( "ignores clicks in the left margin for " + align + " alignment" , () => {
			const menu = startMenu( align ) ;
			assert( menu.previousHintX > 1 ) ;
			menu.click( 1 ) ;
			assert.strictEqual( menu.submit() , 2 ) ;
		} ) ;
	}

	it( "retains the default left-aligned hitbox" , () => {
		const menu = startMenu( undefined ) ;
		assert.strictEqual( menu.previousHintX , 1 ) ;
		menu.click( menu.previousHintX ) ;
		assert.strictEqual( menu.submit() , 0 ) ;
	} ) ;
} ) ;
