import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function GoogleVoiceOrders(props) {
  function getHourDifference(dateString1) {
    const date1 = new Date(dateString1)?.toISOString()?.slice(0, 16);
    const date2 = new Date()?.toISOString()?.slice(0, 16);
    if (!dateString1) {
      return 25;
    }
    const diffInMs = Math.abs(new Date(date2) - new Date(date1));
    if (isNaN(diffInMs)) {
      return 25;
    }
    const diffInHours = diffInMs / (1000 * 60 * 60); // convert to hours

    if (isNaN(diffInHours)) {
      return 25;
    }
    return diffInHours.toFixed(2); // round off to 2 decimal places
  }

  const [todaysOrders, setTodaysOrders] = useState([]);
  const [yesterdaysOrders, setYesterdaysOrders] = useState([]);
  const [earlierOrders, setEarlierOrders] = useState([]);
  //  sorting orders
  useEffect(() => {
    // Convert date strings to Date objects and split into categories.
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const todayOrders = [];
    const yesterdayOrders = [];
    const earlierOrders = [];

    props?.gVoice?.forEach((order) => {
      const purchaseDate = new Date(order.purchaseDate);
      if (purchaseDate.toDateString() === today.toDateString()) {
        todayOrders.push(order);
      } else if (purchaseDate.toDateString() === yesterday.toDateString()) {
        yesterdayOrders.push(order);
      } else {
        earlierOrders.push(order);
      }
    });

    setTodaysOrders(todayOrders);
    setYesterdaysOrders(yesterdayOrders);
    setEarlierOrders(earlierOrders);
  }, [props?.gVoice]);


  // download orders function.
  const downloadOrders = (orders) => {
    // Create a text representation of the orders
    const orderText = 'Google Voice orders\n\n'+ orders
      ?.map((order, index) => {
        return `Order ID: ${index + 1}\nState: ${
          order.state || ""
        }\nEmail:  ${order.email || ""}\nPassword:  ${order.password || ""}\nRecovery Email:  ${
          order.recoveryMail || ""
        }\nPurchase Date:  ${
          order.purchaseDate || ""
        } \n\n_______________________________________ \n`;
      })
      .join("\n");

    // Create a Blob containing the text
    const blob = new Blob([orderText], { type: "text/plain" });

    // Create a download link
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Google Voice orders.txt`;

    // Simulate a click to trigger the download
    link.click();
  };

  return (
    <div>
      <div className="mb-[30px]">
       
        <div className="overflow-x-auto mb-3">
          
          <div>
            <h1 className="text-sm text-slate-400 text-center py-6">{!props?.gVoice?.length && 'No Orders!' }</h1>
          </div>

          {todaysOrders.length > 0 && (
            <div  className="overflow-x-auto mb-3">
              <div className="flex items-center gap-3">
                <h2 className="my-2 text-sm">Todays Orders</h2>
                <div>
                  <button className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1 rounded-lg transition-colors"
                  onClick={()=>{
                    downloadOrders(todaysOrders, 'Google voice') 
                  }}
                  >
                    Download
                  </button>
                </div>
              </div>{" "}
              <table className="vault-table bg-[#0b0f16] rounded-xl overflow-hidden border border-white/[0.08]">
                {tableHeader}
                <tbody>
                  {todaysOrders.map((item, index) => {
                    return (
                      <tr
                        key={index}
                        className="hover:bg-emerald-500/5"
                      >
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {index + 1}
                        </td>

                        <td className="border-collapse border-b  border-slate-500 py-2 px-3">
                          {item?.state}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.email}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.password}
                        </td>

                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {item?.recoveryMail}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {!item.purchaseDate ||
                          getHourDifference(item?.purchaseDate) > 24 ? (
                            ""
                          ) : (
                            <Link
                              to={`/dash/refund-request/gVoice/${item?._id}`}
                              className="bg-primary text-light px-3 py-1 rounded-md  hover:bg-secondary"
                            >
                              Refund
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {yesterdaysOrders.length > 0 && (
            <div  className="overflow-x-auto mb-3">
              <div className="flex items-center gap-3">
                <h2 className="my-2 text-sm">Yesterday Orders</h2>
                <div>
                  <button className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1 rounded-lg transition-colors"
                   onClick={()=>{
                    downloadOrders(yesterdaysOrders, 'Google voice') 
                  }}
                  >
                    Download
                  </button>
                </div>
              </div>
              <table className="vault-table bg-[#0b0f16] rounded-xl overflow-hidden border border-white/[0.08]">
              {tableHeader}
                <tbody>
                  {yesterdaysOrders.map((item, index) => {
                    return (
                      <tr
                        key={index}
                        className="hover:bg-emerald-500/5"
                      >
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {index + 1}
                        </td>

                        <td className="border-collapse border-b  border-slate-500 py-2 px-3">
                          {item?.state}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.email}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.password}
                        </td>

                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {item?.recoveryMail}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {!item.purchaseDate ||
                          getHourDifference(item?.purchaseDate) > 24 ? (
                            ""
                          ) : (
                            <Link
                              to={`/dash/refund-request/gVoice/${item?._id}`}
                              className="bg-primary text-light px-3 py-1 rounded-md  hover:bg-secondary"
                            >
                              Refund
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {earlierOrders.length > 0 && (
            <div  className="overflow-x-auto mb-3">
              <div className="flex items-center gap-3">
                <h2 className="my-2 text-sm">{(!todaysOrders?.length && !yesterdaysOrders?.length)? 'All':'Earlier'} Orders</h2>
                <div>
                  <button className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1 rounded-lg transition-colors"
                   onClick={()=>{
                    downloadOrders(earlierOrders, 'Google voice') 
                  }}
                  >
                    Download 
                  </button>
                </div>
              </div>

              <table className="vault-table bg-[#0b0f16] rounded-xl overflow-hidden border border-white/[0.08]">
              {tableHeader}
                <tbody>
                  {earlierOrders.map((item, index) => {
                    return (
                      <tr
                        key={index}
                        className="hover:bg-emerald-500/5"
                      >
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {index + 1}
                        </td>

                        <td className="border-collapse border-b  border-slate-500 py-2 px-3">
                          {item?.state}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.email}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-2 px-3">
                          {item?.password}
                        </td>

                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {item?.recoveryMail}
                        </td>
                        <td className="border-collapse border-b border-slate-500 py-3 px-3">
                          {!item.purchaseDate ||
                          getHourDifference(item?.purchaseDate) > 24 ? (
                            ""
                          ) : (
                            <Link
                              to={`/dash/refund-request/gVoice/${item?._id}`}
                              className="bg-primary text-light px-3 py-1 rounded-md  hover:bg-secondary"
                            >
                              Refund
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GoogleVoiceOrders;

const tableHeader = (
  <thead>
    <tr>
      <th className="border-collapse border border-slate-500 py-2 px-3">Id</th>
      <th className="border-collapse border border-slate-500 py-2 px-3">
        State
      </th>
      <th className="border-collapse border border-slate-500 py-2 px-3">
        Email
      </th>
      <th className="border-collapse border border-slate-500 py-2 px-3">
        Password
      </th>
      <th className="border-collapse border border-slate-500 py-2 px-3">
        Recovery Email
      </th>
      <th className="border-collapse border border-slate-500 py-2 px-3"></th>
    </tr>
  </thead>
);
