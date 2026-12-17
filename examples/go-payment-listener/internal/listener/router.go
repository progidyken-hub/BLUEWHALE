package listener

import (
	"log"

	"github.com/REDISHFISH/BLUEWHALE/packages/core-go/routing"
	"github.com/stellar/go/protocols/horizon/operations"
)

// ExtractRouting extracts routing information from a Horizon payment operation.
func ExtractRouting(payment operations.Payment) routing.RoutingResult {
	memoType := "none"
	memo := ""
	if payment.Transaction != nil {
		memoType = payment.Transaction.MemoType
		memo = payment.Transaction.Memo
	} else {
		log.Printf("warning: payment transaction is nil; falling back to memoType=none")
	}

	return routing.Extract(routing.RoutingInput{
		Destination:   payment.To,
		SourceAccount: payment.From,
		MemoType:      memoType,
		Memo:          memo,
	})
}

// ExtractRoutingFromPathPaymentStrictReceive extracts routing information from a
// Horizon path payment strict receive operation.
func ExtractRoutingFromPathPaymentStrictReceive(op operations.PathPaymentStrictReceive) routing.RoutingResult {
	memoType := "none"
	memo := ""
	if op.Transaction != nil {
		memoType = op.Transaction.MemoType
		memo = op.Transaction.Memo
	} else {
		log.Printf("warning: path payment transaction is nil; falling back to memoType=none")
	}

	return routing.Extract(routing.RoutingInput{
		Destination:   op.To,
		SourceAccount: op.From,
		MemoType:      memoType,
		Memo:          memo,
	})
}

// ExtractRoutingFromPathPaymentStrictSend extracts routing information from a
// Horizon path payment strict send operation.
func ExtractRoutingFromPathPaymentStrictSend(op operations.PathPaymentStrictSend) routing.RoutingResult {
	memoType := "none"
	memo := ""
	if op.Transaction != nil {
		memoType = op.Transaction.MemoType
		memo = op.Transaction.Memo
	} else {
		log.Printf("warning: path payment transaction is nil; falling back to memoType=none")
	}

	return routing.Extract(routing.RoutingInput{
		Destination:   op.To,
		SourceAccount: op.From,
		MemoType:      memoType,
		Memo:          memo,
	})
}

// ExtractRoutingFromCreateAccount extracts routing information from a Horizon
// create account operation.
func ExtractRoutingFromCreateAccount(op operations.CreateAccount) routing.RoutingResult {
	memoType := "none"
	memo := ""
	if op.Transaction != nil {
		memoType = op.Transaction.MemoType
		memo = op.Transaction.Memo
	} else {
		log.Printf("warning: create account transaction is nil; falling back to memoType=none")
	}

	return routing.Extract(routing.RoutingInput{
		Destination:   op.Account,
		SourceAccount: op.Funder,
		MemoType:      memoType,
		Memo:          memo,
	})
}
