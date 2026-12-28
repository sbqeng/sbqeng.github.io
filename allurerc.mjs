/** Settings of the test report (https://allurereport.org). */
export default {
  name: 'Website tests',
  output: 'allure-report',
  plugins: { awesome: { options: { reportName: 'Website tests', groupBy: ['parentSuite', 'suite', 'subSuite'] } } },
};
