import React from "react";

function DumpsOrders(props) {

  function formatCurrency(number) {
    return Number.parseFloat(number).toFixed(2);
  }
 // download orders function.
 const downloadOrders = () => {
  // Create a text representation of the orders
  const orderText = 'Dumps Orders \n\n'+ props?.dump
    ?.map((order, index) => {
      return `Order ID: ${index + 1}\nBin: ${order.bin || ''}\nTrack 1:  ${order.track1 || ''}\nTrack 2:  ${order.track2 || ''}\nCVC:${
        order?.svc || ''
      }\nEXP:${
        order?.exp || ''
      }\nBank:${
        order?.Bank || ''
      }\nPurchase Date:${
        order?.purchaseDate || ''
      } \n\n_______________________________________ \n`;
    })
    .join("\n");

  // Create a Blob containing the text
  const blob = new Blob([orderText], { type: "text/plain" });

  // Create a download link
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Dump orders.txt";

  // Simulate a click to trigger the download
  link.click();
};


  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors"
          onClick={() => {
            downloadOrders();
          }}
        >
          Download Orders
        </button>
      </div>

      <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Dumps orders">
        <table className="vault-table">
          <thead>
            <tr>
              <th>Id</th>
              <th>Bin</th>
              <th>Track 1</th>
              <th>Track 2</th>
              <th>SVC</th>
              <th>EXP</th>
              <th>Bank</th>
              <th>Checker</th>
            </tr>
          </thead>

          <tbody>
            {!props?.dump || props?.dump?.length < 1 ? (
              <tr>
                <td colSpan={8} className="text-slate-400 text-center py-8">
                  No Dump orders
                </td>
              </tr>
            ) : (
              props?.dump?.map((item, index) => (
                <tr key={index}>
                  <td className="font-mono-code text-slate-400">{index + 1}</td>
                  <td className="font-mono-code text-emerald-300">{item?.bin}</td>
                  <td className="font-mono-code text-xs">{item?.track1}</td>
                  <td className="font-mono-code text-xs">{item?.track2}</td>
                  <td className="font-mono-code">{item?.svc}</td>
                  <td className="font-mono-code">{item?.exp}</td>
                  <td>{item?.bank}</td>
                  <td className="text-slate-400">Unavailable</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DumpsOrders;
