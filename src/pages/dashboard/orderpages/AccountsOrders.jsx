import React from "react";
function AccountsOrders(props) {

  const handleDownload = (fileName) => {
    window.location.href = `${fileName}`;
  };
 

  function formatCurrency(number) {
    return Number.parseFloat(number).toFixed(2);
  }
  return (
    <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Account orders">
      <table className="vault-table">
        <thead>
          <tr>
            <th>Id</th>
            <th>Category</th>
            <th>Country</th>
            <th>State</th>
            <th>Description</th>
            <th>Size</th>
            <th>Download</th>
          </tr>
        </thead>

        <tbody>
          {!props?.account || props?.account?.length < 1 ? (
            <tr>
              <td colSpan={7} className="text-slate-400 text-center py-8">
                No Account orders
              </td>
            </tr>
          ) : (
            props?.account?.map((item, index) => (
              <tr key={index}>
                <td className="font-mono-code text-slate-400">{index + 1}</td>
                <td className="font-medium text-white">{item?.category}</td>
                <td>{item?.country}</td>
                <td>{item?.state}</td>
                <td className="max-w-xs">{item?.description}</td>
                <td className="font-mono-code text-xs">{item?.size}</td>
                <td>
                  <a
                    href={`${item?.filePath}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleDownload(item?.filePath);
                    }}
                    download
                    className="text-emerald-400 hover:text-emerald-300 underline font-medium"
                  >
                    Download File
                  </a>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default AccountsOrders;
